using AIIMS.Domain.Entities;

namespace AIIMS.Application.Services
{
    public interface IAnalyticsService
    {
        Task<List<Item>> GetDeadStockItems(int days);

        Task<List<Stock>> GetLowStockItems();

        Task GenerateReorderSuggestions();

        // Forecast
        Task<List<DemandForecast>> GetForecast(int itemId);

        // Trends
        Task<object> GetTrends(int itemId);

        // Dashboard summary
        Task<object> GetDashboardSummary();
    }
}