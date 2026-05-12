using AIIMS.Application.Services;
using AIIMS.Domain.Entities;
using AIIMS.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AIIMS.Infrastructure.Services
{
    public class SupplierService : ISupplierService
    {
        private readonly AppDbContext _context;

        public SupplierService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<Supplier>> GetAllSuppliers()
        {
            return await _context.Suppliers
                .Include(s => s.PurchaseOrders)
                .OrderByDescending(s => s.CreatedAt)
                .ToListAsync();
        }

        public async Task<Supplier?> GetSupplierById(int id)
        {
            return await _context.Suppliers
                .Include(s => s.PurchaseOrders)!
                    .ThenInclude(po => po.Items)
                .FirstOrDefaultAsync(s => s.SupplierId == id);
        }

        public async Task<Supplier> CreateSupplier(Supplier supplier)
        {
            supplier.CreatedAt = DateTime.UtcNow;
            supplier.IsActive = true;
            await _context.Suppliers.AddAsync(supplier);
            await _context.SaveChangesAsync();
            return supplier;
        }
    }
}
