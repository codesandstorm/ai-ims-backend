using AIIMS.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AIIMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AlertController : ControllerBase
    {
        private readonly IAlertService _alertService;

        public AlertController(IAlertService alertService)
        {
            _alertService = alertService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAlerts()
        {
            var alerts = await _alertService.GetRecentAlerts();
            return Ok(alerts);
        }

        [HttpGet("count")]
        public async Task<IActionResult> GetUnreadCount()
        {
            var count = await _alertService.GetUnreadAlertCount();
            return Ok(new { count });
        }

        [HttpPatch("{id}/read")]
        public async Task<IActionResult> MarkAsRead(int id)
        {
            await _alertService.MarkAsRead(id);
            return Ok("Alert marked as read.");
        }

        [HttpPatch("read-all")]
        public async Task<IActionResult> MarkAllAsRead()
        {
            await _alertService.MarkAllAsRead();
            return Ok("All alerts marked as read.");
        }
    }
}
