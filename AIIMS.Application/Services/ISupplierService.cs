using AIIMS.Domain.Entities;

namespace AIIMS.Application.Services
{
    public interface ISupplierService
    {
        Task<List<Supplier>> GetAllSuppliers();
        Task<Supplier?> GetSupplierById(int id);
        Task<Supplier> CreateSupplier(Supplier supplier);
    }
}
