using AIIMS.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AIIMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class WarehouseController : ControllerBase
    {
        private readonly IWarehouseService _warehouseService;

        public WarehouseController(IWarehouseService warehouseService)
        {
            _warehouseService = warehouseService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var warehouses = await _warehouseService.GetAllWarehouses();
            return Ok(warehouses);
        }

        [HttpGet("zones")]
        public async Task<IActionResult> GetZones()
        {
            var zones = await _warehouseService.GetZonesWithDetails();
            return Ok(zones);
        }

        [HttpGet("zones/{zoneId}/locations")]
        public async Task<IActionResult> GetLocationsByZone(int zoneId)
        {
            var locations = await _warehouseService.GetLocationsByZone(zoneId);
            return Ok(locations);
        }

        [HttpGet("locations")]
        public async Task<IActionResult> GetAllLocations()
        {
            var locations = await _warehouseService.GetAllLocations();
            return Ok(locations);
        }
    }
}
