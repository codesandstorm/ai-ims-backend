using AIIMS.Application.Services;
using AIIMS.Domain.Entities;
using AIIMS.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AIIMS.Infrastructure.Services
{
    public class AnalyticsService : IAnalyticsService
    {
        private readonly AppDbContext _context;

        public AnalyticsService(AppDbContext context)
        {
            _context = context;
        }

        // Detect items with no movement for X days
        public async Task<List<Item>> GetDeadStockItems(int days)
        {
            var cutoffDate = DateTime.UtcNow.AddDays(-days);

            var deadStockItems = await _context.Items
                .Where(item =>
                    !_context.InventoryTransactions
                    .Any(t => t.ItemId == item.ItemId && t.CreatedAt > cutoffDate))
                .ToListAsync();

            return deadStockItems;
        }

        // Detect items below minimum stock level
        public async Task<List<Stock>> GetLowStockItems()
        {
            var lowStock = await _context.Stocks
                .Include(s => s.Item)
                .Include(s => s.Location)
                .Join(_context.StockThresholds,
                    stock => stock.ItemId,
                    threshold => threshold.ItemId,
                    (stock, threshold) => new { stock, threshold })
                .Where(x => x.stock.Quantity <= x.threshold.MinQty)
                .Select(x => x.stock)
                .ToListAsync();

            return lowStock;
        }

        // Generate reorder suggestions automatically
        public async Task GenerateReorderSuggestions()
        {
            var thresholds = await _context.StockThresholds.ToListAsync();

            foreach (var threshold in thresholds)
            {
                var stock = await _context.Stocks
                    .FirstOrDefaultAsync(s => s.ItemId == threshold.ItemId);

                if (stock != null && stock.Quantity <= threshold.MinQty)
                {
                    var suggestion = new ReorderSuggestion
                    {
                        ItemId = threshold.ItemId,
                        SuggestedQty = threshold.ReorderQty,
                        ReorderDate = DateTime.UtcNow,
                        Status = "PENDING"
                    };

                    await _context.ReorderSuggestions.AddAsync(suggestion);
                }
            }

            await _context.SaveChangesAsync();
        }

        // Demand forecast data
        public async Task<List<DemandForecast>> GetForecast(int itemId)
        {
            return await _context.DemandForecasts
                .Where(f => f.ItemId == itemId)
                .OrderBy(f => f.ForecastDate)
                .ToListAsync();
        }

        // Trend analysis — monthly aggregates from stock history
        public async Task<object> GetTrends(int itemId)
        {
            var history = await _context.StockHistories
                .Where(h => h.ItemId == itemId)
                .OrderBy(h => h.Date)
                .ToListAsync();

            // Group by month
            var monthlyData = history
                .GroupBy(h => new { h.Date.Year, h.Date.Month })
                .Select(g => new
                {
                    month = $"{g.Key.Year}-{g.Key.Month:D2}",
                    totalChange = g.Sum(x => x.QtyChange),
                    avgChange = g.Average(x => x.QtyChange),
                    count = g.Count()
                })
                .ToList();

            // Also get transaction-based monthly movement
            var transactions = await _context.InventoryTransactions
                .Where(t => t.ItemId == itemId && t.CreatedAt >= DateTime.UtcNow.AddMonths(-12))
                .ToListAsync();

            var monthlyTransactions = transactions
                .GroupBy(t => new { t.CreatedAt.Year, t.CreatedAt.Month })
                .Select(g => new
                {
                    month = $"{g.Key.Year}-{g.Key.Month:D2}",
                    stockIn = g.Where(x => x.Type == "IN").Sum(x => x.Quantity),
                    stockOut = g.Where(x => x.Type == "OUT").Sum(x => x.Quantity),
                    transfers = g.Where(x => x.Type == "TRANSFER").Sum(x => x.Quantity),
                    total = g.Sum(x => x.Quantity)
                })
                .OrderBy(x => x.month)
                .ToList();

            return new { monthlyData, monthlyTransactions };
        }

        // Dashboard summary data
        public async Task<object> GetDashboardSummary()
        {
            var totalItems = await _context.Items.CountAsync();
            var totalStockValue = await _context.Stocks
                .Join(_context.Items,
                    stock => stock.ItemId,
                    item => item.ItemId,
                    (stock, item) => stock.Quantity * item.BasePrice)
                .SumAsync(v => (decimal?)v) ?? 0;

            var lowStockCount = await _context.Stocks
                .Join(_context.StockThresholds,
                    stock => stock.ItemId,
                    threshold => threshold.ItemId,
                    (stock, threshold) => new { stock, threshold })
                .CountAsync(x => x.stock.Quantity <= x.threshold.MinQty);

            var deadStockCount = await _context.Items
                .CountAsync(item =>
                    !_context.InventoryTransactions
                    .Any(t => t.ItemId == item.ItemId && t.CreatedAt > DateTime.UtcNow.AddDays(-90)));

            // Last 30 days daily movement
            var thirtyDaysAgo = DateTime.UtcNow.AddDays(-30);
            var dailyMovement = await _context.InventoryTransactions
                .Where(t => t.CreatedAt >= thirtyDaysAgo)
                .ToListAsync();

            var dailyData = Enumerable.Range(0, 30).Select(i =>
            {
                var date = DateTime.UtcNow.Date.AddDays(-29 + i);
                var dayTransactions = dailyMovement.Where(t => t.CreatedAt.Date == date);
                return new
                {
                    date = date.ToString("MMM dd"),
                    stockIn = dayTransactions.Where(t => t.Type == "IN").Sum(t => t.Quantity),
                    stockOut = dayTransactions.Where(t => t.Type == "OUT").Sum(t => t.Quantity)
                };
            }).ToList();

            return new
            {
                totalItems,
                totalStockValue,
                lowStockCount,
                deadStockCount,
                dailyMovement = dailyData
            };
        }
    }
}