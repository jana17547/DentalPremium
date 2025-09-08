using DentalPremiumBack.Data;
using DentalPremiumBack.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DentalPremiumBack.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EquipmentMaintenanceController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public EquipmentMaintenanceController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/equipmentmaintenance
        [HttpGet]
        public async Task<IActionResult> GetMaintenanceRecords()
        {
            var records = await _context.EquipmentMaintenances
                                    .Include(em => em.Inventory)
                                    .ToListAsync();
            return Ok(records);
        }

        // GET: api/equipmentmaintenance/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetMaintenanceRecord(int id)
        {
            var record = await _context.EquipmentMaintenances
                                    .Include(em => em.Inventory)
                                    .FirstOrDefaultAsync(em => em.MaintenanceId == id);
            if (record == null)
                return NotFound();
            return Ok(record);
        }

        // POST: api/equipmentmaintenance
        [HttpPost]
        public async Task<IActionResult> CreateMaintenanceRecord([FromBody] EquipmentMaintenance record)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            record.CreatedAt = DateTime.UtcNow;

            _context.EquipmentMaintenances.Add(record);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetMaintenanceRecord), new { id = record.MaintenanceId }, record);
        }

        // PUT: api/equipmentmaintenance/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateMaintenanceRecord(int id, [FromBody] EquipmentMaintenance record)
        {
            if (id != record.MaintenanceId)
                return BadRequest("ID mismatch");

            var existing = await _context.EquipmentMaintenances.FindAsync(id);
            if (existing == null)
                return NotFound();

            existing.InventoryId = record.InventoryId;
            existing.ServiceDate = record.ServiceDate;
            existing.NextServiceDate = record.NextServiceDate;
            existing.Notes = record.Notes;

            _context.EquipmentMaintenances.Update(existing);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/equipmentmaintenance/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteMaintenanceRecord(int id)
        {
            var record = await _context.EquipmentMaintenances.FindAsync(id);
            if (record == null)
                return NotFound();

            _context.EquipmentMaintenances.Remove(record);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
