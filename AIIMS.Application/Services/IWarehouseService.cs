using AIIMS.Domain.Entities;

namespace AIIMS.Application.Services
{
    public interface IWarehouseService
    {
        Task<List<Warehouse>> GetAllWarehouses();
        Task<List<Zone>> GetZonesWithDetails();
        Task<List<Location>> GetLocationsByZone(int zoneId);
        Task<List<Location>> GetAllLocations();
    }
}
