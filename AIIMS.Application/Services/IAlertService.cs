using AIIMS.Domain.Entities;

namespace AIIMS.Application.Services
{
    public interface IAlertService
    {
        Task<List<Alert>> GetRecentAlerts(int count = 20);
        Task<int> GetUnreadAlertCount();
        Task MarkAsRead(int alertId);
        Task MarkAllAsRead();
    }
}
