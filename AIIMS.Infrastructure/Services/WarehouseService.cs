using AIIMS.Application.Services;
using AIIMS.Domain.Entities;
using AIIMS.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AIIMS.Infrastructure.Services
{
    public class WarehouseService : IWarehouseService
    {
        private readonly AppDbContext _context;

        public WarehouseService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<Warehouse>> GetAllWarehouses()
        {
            return await _context.Warehouses
                .Include(w => w.Zones)!
                    .ThenInclude(z => z.Locations)
                .ToListAsync();
        }

        public async Task<List<Zone>> GetZonesWithDetails()
        {
            var zones = await _context.Zones
                .Include(z => z.Warehouse)
                .Include(z => z.Locations)
                .ToListAsync();

            return zones;
        }

        public async Task<List<Location>> GetLocationsByZone(int zoneId)
        {
            return await _context.Locations
                .Where(l => l.ZoneId == zoneId)
                .Include(l => l.Zone)
                .ToListAsync();
        }

        public async Task<List<Location>> GetAllLocations()
        {
            return await _context.Locations
                .Include(l => l.Zone)
                .ToListAsync();
        }
    }
}
