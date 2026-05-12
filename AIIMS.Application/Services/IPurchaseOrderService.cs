using AIIMS.Domain.Entities;

namespace AIIMS.Application.Services
{
    public interface IPurchaseOrderService
    {
        Task<List<PurchaseOrder>> GetAllPurchaseOrders();
        Task<PurchaseOrder?> GetPurchaseOrderById(int id);
        Task<PurchaseOrder> CreatePurchaseOrder(PurchaseOrder order);
        Task MarkAsReceived(int poId, int userId);
    }
}
