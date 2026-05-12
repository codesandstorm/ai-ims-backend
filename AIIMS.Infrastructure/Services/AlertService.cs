using AIIMS.Application.Services;
using AIIMS.Domain.Entities;
using AIIMS.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AIIMS.Infrastructure.Services
{
    public class AlertService : IAlertService
    {
        private readonly AppDbContext _context;

        public AlertService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<Alert>> GetRecentAlerts(int count = 20)
        {
            return await _context.Alerts
                .Include(a => a.Item)
                .OrderByDescending(a => a.CreatedAt)
                .Take(count)
                .ToListAsync();
        }

        public async Task<int> GetUnreadAlertCount()
        {
            return await _context.Alerts
                .CountAsync(a => !a.IsResolved);
        }

        public async Task MarkAsRead(int alertId)
        {
            var alert = await _context.Alerts.FindAsync(alertId);
            if (alert != null)
            {
                alert.IsResolved = true;
                await _context.SaveChangesAsync();
            }
        }

        public async Task MarkAllAsRead()
        {
            var unreadAlerts = await _context.Alerts
                .Where(a => !a.IsResolved)
                .ToListAsync();

            foreach (var alert in unreadAlerts)
            {
                alert.IsResolved = true;
            }

            await _context.SaveChangesAsync();
        }
    }
}
