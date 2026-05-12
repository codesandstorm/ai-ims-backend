using AIIMS.Application.Services;
using AIIMS.Domain.Entities;
using AIIMS.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AIIMS.Infrastructure.Services
{
    public class PurchaseOrderService : IPurchaseOrderService
    {
        private readonly AppDbContext _context;
        private readonly IInventoryService _inventoryService;

        public PurchaseOrderService(AppDbContext context, IInventoryService inventoryService)
        {
            _context = context;
            _inventoryService = inventoryService;
        }

        public async Task<List<PurchaseOrder>> GetAllPurchaseOrders()
        {
            return await _context.PurchaseOrders
                .Include(po => po.Supplier)
                .Include(po => po.Items)!
                    .ThenInclude(i => i.Item)
                .OrderByDescending(po => po.OrderDate)
                .ToListAsync();
        }

        public async Task<PurchaseOrder?> GetPurchaseOrderById(int id)
        {
            return await _context.PurchaseOrders
                .Include(po => po.Supplier)
                .Include(po => po.Items)!
                    .ThenInclude(i => i.Item)
                .FirstOrDefaultAsync(po => po.POId == id);
        }

        public async Task<PurchaseOrder> CreatePurchaseOrder(PurchaseOrder order)
        {
            order.OrderDate = DateTime.UtcNow;
            order.Status = "Draft";
            order.TotalAmount = order.Items?.Sum(i => i.QtyOrdered * i.UnitPrice) ?? 0;
            await _context.PurchaseOrders.AddAsync(order);
            await _context.SaveChangesAsync();
            return order;
        }

        public async Task MarkAsReceived(int poId, int userId)
        {
            var po = await _context.PurchaseOrders
                .Include(p => p.Items)
                .FirstOrDefaultAsync(p => p.POId == poId);

            if (po == null) throw new Exception("Purchase order not found");

            po.Status = "Received";

            // Auto stock-in each line item
            if (po.Items != null)
            {
                // Use first location as default
                var defaultLocation = await _context.Locations.FirstOrDefaultAsync();
                var locationId = defaultLocation?.LocationId ?? 1;

                foreach (var item in po.Items)
                {
                    await _inventoryService.StockIn(item.ItemId, locationId, item.QtyOrdered, userId);
                }
            }

            await _context.SaveChangesAsync();
        }
    }
}
