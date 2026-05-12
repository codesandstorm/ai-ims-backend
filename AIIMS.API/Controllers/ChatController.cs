using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Text.Json;

namespace AIIMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ChatController : ControllerBase
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IConfiguration _configuration;
        private readonly ILogger<ChatController> _logger;

        public ChatController(
            IHttpClientFactory httpClientFactory,
            IConfiguration configuration,
            ILogger<ChatController> logger)
        {
            _httpClientFactory = httpClientFactory;
            _configuration = configuration;
            _logger = logger;
        }

        [HttpPost("relay")]
        [Authorize]
        public async Task<IActionResult> Relay([FromBody] JsonElement body)
        {
            var apiKey = _configuration["Anthropic:ApiKey"];
            if (string.IsNullOrWhiteSpace(apiKey))
                return StatusCode(502, new { error = "AI service not configured" });

            try
            {
                var client = _httpClientFactory.CreateClient("anthropic");
                var request = new HttpRequestMessage(HttpMethod.Post, "v1/messages")
                {
                    Content = new StringContent(body.GetRawText(), System.Text.Encoding.UTF8, "application/json")
                };
                request.Headers.Add("x-api-key", apiKey);
                request.Headers.Add("anthropic-version", "2023-06-01");

                using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(30));
                var response = await client.SendAsync(request, cts.Token);
                var responseContent = await response.Content.ReadAsStringAsync(cts.Token);

                if (!response.IsSuccessStatusCode)
                {
                    _logger.LogWarning("Anthropic API returned {Code}: {Body}", (int)response.StatusCode, responseContent[..Math.Min(responseContent.Length, 300)]);
                    return StatusCode(502, new { error = "AI service unavailable" });
                }

                return Content(responseContent, "application/json");
            }
            catch (TaskCanceledException)
            {
                return StatusCode(502, new { error = "AI service timed out" });
            }
            catch (HttpRequestException ex)
            {
                _logger.LogError(ex, "Failed to reach Anthropic API.");
                return StatusCode(502, new { error = "AI service unavailable" });
            }
        }
    }
}
