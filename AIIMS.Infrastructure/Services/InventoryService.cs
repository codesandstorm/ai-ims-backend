using AIIMS.Application.Services;
using AIIMS.Domain.Entities;
using AIIMS.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AIIMS.Infrastructure.Services
{
    public class InventoryService : IInventoryService
    {
        private readonly AppDbContext _context;

        public InventoryService(AppDbContext context)
        {
            _context = context;
        }

        // ========================
        // STOCK IN
        // ========================
        public async Task StockIn(int itemId, int locationId, int quantity, int userId)
        {
            var stock = await _context.Stocks
                .FirstOrDefaultAsync(s => s.ItemId == itemId && s.LocationId == locationId);

            if (stock == null)
            {
                stock = new Stock
                {
                    ItemId = itemId,
                    LocationId = locationId,
                    Quantity = quantity,
                    ReservedQty = 0,
                    LastUpdated = DateTime.UtcNow
                };

                await _context.Stocks.AddAsync(stock);
            }
            else
            {
                stock.Quantity += quantity;
                stock.LastUpdated = DateTime.UtcNow;
            }

            var transaction = new InventoryTransaction
            {
                ItemId = itemId,
                UserId = userId,
                Type = "IN",
                Quantity = quantity,
                ToLocationId = locationId,
                CreatedAt = DateTime.UtcNow
            };

            await _context.InventoryTransactions.AddAsync(transaction);

            await _context.SaveChangesAsync();
        }

        // ========================
        // STOCK OUT
        // ========================
        public async Task StockOut(int itemId, int locationId, int quantity, int userId)
        {
            var stock = await _context.Stocks
                .FirstOrDefaultAsync(s => s.ItemId == itemId && s.LocationId == locationId);

            if (stock == null || stock.Quantity < quantity)
            {
                throw new Exception("Insufficient stock");
            }

            stock.Quantity -= quantity;
            stock.LastUpdated = DateTime.UtcNow;

            var transaction = new InventoryTransaction
            {
                ItemId = itemId,
                UserId = userId,
                Type = "OUT",
                Quantity = quantity,
                FromLocationId = locationId,
                CreatedAt = DateTime.UtcNow
            };

            await _context.InventoryTransactions.AddAsync(transaction);

            await _context.SaveChangesAsync();
        }

        // ========================
        // TRANSFER STOCK
        // ========================
        public async Task TransferStock(int itemId, int fromLocationId, int toLocationId, int quantity, int userId)
        {
            var sourceStock = await _context.Stocks
                .FirstOrDefaultAsync(s => s.ItemId == itemId && s.LocationId == fromLocationId);

            if (sourceStock == null || sourceStock.Quantity < quantity)
            {
                throw new Exception("Insufficient stock for transfer");
            }

            sourceStock.Quantity -= quantity;
            sourceStock.LastUpdated = DateTime.UtcNow;

            var destinationStock = await _context.Stocks
                .FirstOrDefaultAsync(s => s.ItemId == itemId && s.LocationId == toLocationId);

            if (destinationStock == null)
            {
                destinationStock = new Stock
                {
                    ItemId = itemId,
                    LocationId = toLocationId,
                    Quantity = quantity,
                    ReservedQty = 0,
                    LastUpdated = DateTime.UtcNow
                };

                await _context.Stocks.AddAsync(destinationStock);
            }
            else
            {
                destinationStock.Quantity += quantity;
                destinationStock.LastUpdated = DateTime.UtcNow;
            }

            var transaction = new InventoryTransaction
            {
                ItemId = itemId,
                UserId = userId,
                Type = "TRANSFER",
                Quantity = quantity,
                FromLocationId = fromLocationId,
                ToLocationId = toLocationId,
                CreatedAt = DateTime.UtcNow
            };

            await _context.InventoryTransactions.AddAsync(transaction);

            await _context.SaveChangesAsync();
        }

        // ========================
        // READ METHODS
        // ========================

        public async Task<List<Stock>> GetStockByItem(int itemId)
        {
            return await _context.Stocks
                .Where(s => s.ItemId == itemId)
                .Include(s => s.Location)
                .ToListAsync();
        }

        public async Task<List<InventoryTransaction>> GetAllTransactions()
        {
            return await _context.InventoryTransactions
                .Include(t => t.Item)
                .Include(t => t.User)
                .OrderByDescending(t => t.CreatedAt)
                .ToListAsync();
        }

        public async Task<List<Item>> GetAllItems()
        {
            var items = await _context.Items
                .Include(i => i.Category)
                .ToListAsync();

            foreach (var item in items)
            {
                item.Quantity = await _context.Stocks
                    .Where(s => s.ItemId == item.ItemId)
                    .SumAsync(s => (int?)s.Quantity) ?? 0;
            }

            return items;
        }

        public async Task<List<Location>> GetAllLocations()
        {
            return await _context.Locations
                .Include(l => l.Zone)
                .ToListAsync();
        }

        // ========================
        // RETURN WORKFLOW
        // ========================
        public async Task ProcessReturn(int itemId, int locationId, int quantity, string reason, string? notes, int userId)
        {
            // Add stock back
            var stock = await _context.Stocks
                .FirstOrDefaultAsync(s => s.ItemId == itemId && s.LocationId == locationId);

            if (stock == null)
            {
                stock = new Stock
                {
                    ItemId = itemId,
                    LocationId = locationId,
                    Quantity = quantity,
                    ReservedQty = 0,
                    LastUpdated = DateTime.UtcNow
                };
                await _context.Stocks.AddAsync(stock);
            }
            else
            {
                stock.Quantity += quantity;
                stock.LastUpdated = DateTime.UtcNow;
            }

            // Create return record
            var returnRecord = new Return
            {
                ItemId = itemId,
                BatchId = 0,
                Grade = "Standard",
                Reason = reason + (notes != null ? $" - {notes}" : ""),
                ProcessedBy = userId,
                CreatedAt = DateTime.UtcNow
            };
            await _context.Returns.AddAsync(returnRecord);

            // Create transaction record
            var transaction = new InventoryTransaction
            {
                ItemId = itemId,
                UserId = userId,
                Type = "RETURN",
                Quantity = quantity,
                ToLocationId = locationId,
                ReferenceNo = reason,
                CreatedAt = DateTime.UtcNow
            };
            await _context.InventoryTransactions.AddAsync(transaction);

            await _context.SaveChangesAsync();
        }

        // ========================
        // BARCODE REFRESH
        // ========================
        public async Task RefreshBarcode(int itemId)
        {
            var barcode = await _context.Barcodes
                .FirstOrDefaultAsync(b => b.ItemId == itemId && b.IsActive);

            if (barcode != null)
            {
                barcode.ValidFrom = DateTime.UtcNow;
                barcode.ValidTo = DateTime.UtcNow.AddYears(1);
                barcode.Version += 1;
            }
            else
            {
                // Generate a new barcode
                var newBarcode = new Barcode
                {
                    ItemId = itemId,
                    Code = $"AIIMS-{itemId:D6}-{DateTime.UtcNow:yyMMdd}",
                    Version = 1,
                    IsActive = true,
                    ValidFrom = DateTime.UtcNow,
                    ValidTo = DateTime.UtcNow.AddYears(1)
                };
                await _context.Barcodes.AddAsync(newBarcode);
            }

            await _context.SaveChangesAsync();
        }

        // ========================
        // ITEM DETAIL (rich)
        // ========================
        public async Task<object?> GetItemDetail(int itemId)
        {
            var item = await _context.Items
                .Include(i => i.Category)
                .Include(i => i.BaseUnit)
                .Include(i => i.Barcodes)
                .FirstOrDefaultAsync(i => i.ItemId == itemId);

            if (item == null) return null;

            var stocks = await _context.Stocks
                .Where(s => s.ItemId == itemId)
                .Include(s => s.Location)!
                    .ThenInclude(l => l.Zone)
                .ToListAsync();

            var batches = await _context.Batches
                .Where(b => b.ItemId == itemId)
                .ToListAsync();

            var transactions = await _context.InventoryTransactions
                .Where(t => t.ItemId == itemId)
                .Include(t => t.User)
                .OrderByDescending(t => t.CreatedAt)
                .Take(20)
                .ToListAsync();

            item.Quantity = stocks.Sum(s => s.Quantity);

            return new
            {
                item,
                stocks,
                batches,
                transactions
            };
        }
    }
}