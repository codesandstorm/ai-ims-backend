using AIIMS.Application.Services;
using AIIMS.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AIIMS.API.Controllers
{
    [ApiController]
    [Route("api/purchase-orders")]
    [Authorize]
    public class PurchaseOrderController : ControllerBase
    {
        private readonly IPurchaseOrderService _poService;

        public PurchaseOrderController(IPurchaseOrderService poService)
        {
            _poService = poService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var orders = await _poService.GetAllPurchaseOrders();
            return Ok(orders);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var order = await _poService.GetPurchaseOrderById(id);
            if (order == null) return NotFound();
            return Ok(order);
        }

        [HttpPost]
        public async Task<IActionResult> Create(CreatePORequest request)
        {
            var po = new PurchaseOrder
            {
                SupplierId = request.SupplierId,
                ExpectedDate = request.ExpectedDate,
                Items = request.Items?.Select(i => new POItem
                {
                    ItemId = i.ItemId,
                    QtyOrdered = i.QtyOrdered,
                    UnitPrice = i.UnitPrice
                }).ToList()
            };

            var created = await _poService.CreatePurchaseOrder(po);
            return Ok(created);
        }

        [HttpPatch("{id}/receive")]
        public async Task<IActionResult> MarkReceived(int id, [FromBody] ReceivePORequest request)
        {
            await _poService.MarkAsReceived(id, request.UserId);
            return Ok("Purchase order marked as received and stock updated.");
        }
    }

    public class CreatePORequest
    {
        public int SupplierId { get; set; }
        public DateTime ExpectedDate { get; set; }
        public List<CreatePOItemRequest>? Items { get; set; }
    }

    public class CreatePOItemRequest
    {
        public int ItemId { get; set; }
        public int QtyOrdered { get; set; }
        public decimal UnitPrice { get; set; }
    }

    public class ReceivePORequest
    {
        public int UserId { get; set; }
    }
}
