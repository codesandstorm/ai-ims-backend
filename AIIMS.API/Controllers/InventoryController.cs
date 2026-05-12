using AIIMS.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AIIMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class InventoryController : ControllerBase
    {
        private readonly IInventoryService _inventoryService;

        public InventoryController(IInventoryService inventoryService)
        {
            _inventoryService = inventoryService;
        }

        // ========================
        // WRITE APIs
        // ========================

        [HttpPost("stock-in")]
        public async Task<IActionResult> StockIn(StockInRequest request)
        {
            await _inventoryService.StockIn(
                request.ItemId,
                request.LocationId,
                request.Quantity,
                request.UserId
            );

            return Ok("Stock added successfully");
        }

        [HttpPost("stock-out")]
        public async Task<IActionResult> StockOut(StockOutRequest request)
        {
            await _inventoryService.StockOut(
                request.ItemId,
                request.LocationId,
                request.Quantity,
                request.UserId
            );

            return Ok("Stock removed successfully");
        }

        [HttpPost("transfer")]
        public async Task<IActionResult> Transfer(TransferRequest request)
        {
            await _inventoryService.TransferStock(
                request.ItemId,
                request.FromLocationId,
                request.ToLocationId,
                request.Quantity,
                request.UserId
            );

            return Ok("Stock transferred successfully");
        }

        [HttpPost("return")]
        public async Task<IActionResult> ProcessReturn(ReturnRequest request)
        {
            await _inventoryService.ProcessReturn(
                request.ItemId,
                request.LocationId,
                request.Quantity,
                request.Reason,
                request.Notes,
                request.UserId
            );

            return Ok("Return processed successfully");
        }

        // ========================
        // READ APIs
        // ========================

        [HttpGet("items")]
        public async Task<IActionResult> GetItems()
        {
            var items = await _inventoryService.GetAllItems();
            return Ok(items);
        }

        [HttpGet("item/{itemId}")]
        public async Task<IActionResult> GetStockByItem(int itemId)
        {
            var stock = await _inventoryService.GetStockByItem(itemId);
            return Ok(stock);
        }

        [HttpGet("item/{itemId}/detail")]
        public async Task<IActionResult> GetItemDetail(int itemId)
        {
            var detail = await _inventoryService.GetItemDetail(itemId);
            if (detail == null) return NotFound();
            return Ok(detail);
        }

        [HttpGet("transactions")]
        public async Task<IActionResult> GetTransactions()
        {
            var transactions = await _inventoryService.GetAllTransactions();
            return Ok(transactions);
        }

        [HttpGet("locations")]
        public async Task<IActionResult> GetLocations()
        {
            var locations = await _inventoryService.GetAllLocations();
            return Ok(locations);
        }

        [HttpPut("item/{itemId}/barcode")]
        public async Task<IActionResult> RefreshBarcode(int itemId)
        {
            await _inventoryService.RefreshBarcode(itemId);
            return Ok("Barcode refreshed successfully");
        }
    }

    // ========================
    // REQUEST MODELS
    // ========================

    public class StockInRequest
    {
        public int ItemId { get; set; }
        public int LocationId { get; set; }
        public int Quantity { get; set; }
        public int UserId { get; set; }
    }

    public class StockOutRequest
    {
        public int ItemId { get; set; }
        public int LocationId { get; set; }
        public int Quantity { get; set; }
        public int UserId { get; set; }
    }

    public class TransferRequest
    {
        public int ItemId { get; set; }
        public int FromLocationId { get; set; }
        public int ToLocationId { get; set; }
        public int Quantity { get; set; }
        public int UserId { get; set; }
    }

    public class ReturnRequest
    {
        public int ItemId { get; set; }
        public int LocationId { get; set; }
        public int Quantity { get; set; }
        public string Reason { get; set; } = string.Empty;
        public string? Notes { get; set; }
        public int UserId { get; set; }
    }
}