using DentalPremiumBack.Data;
using DentalPremiumBack.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DentalPremiumBack.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class InventoriesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public InventoriesController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/inventories
        [HttpGet]
        public async Task<IActionResult> GetInventories()
        {
            var inventories = await _context.Inventories.ToListAsync();
            return Ok(inventories);
        }

        // GET: api/inventories/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetInventory(int id)
        {
            var inventory = await _context.Inventories.FindAsync(id);
            if (inventory == null)
                return NotFound();
            return Ok(inventory);
        }

        // POST: api/inventories
        [HttpPost]
        public async Task<IActionResult> CreateInventory([FromBody] Inventory inventory)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            inventory.CreatedAt = DateTime.UtcNow;
            inventory.UpdatedAt = DateTime.UtcNow;

            _context.Inventories.Add(inventory);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetInventory), new { id = inventory.InventoryId }, inventory);
        }

        // PUT: api/inventories/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateInventory(int id, [FromBody] Inventory inventory)
        {
            if (id != inventory.InventoryId)
                return BadRequest("ID mismatch");

            var existing = await _context.Inventories.FindAsync(id);
            if (existing == null)
                return NotFound();

            existing.Name = inventory.Name;
            existing.ItemType = inventory.ItemType;
            existing.Quantity = inventory.Quantity;
            existing.ReorderLevel = inventory.ReorderLevel;
            existing.LastRestockDate = inventory.LastRestockDate;
            existing.UpdatedAt = DateTime.UtcNow;

            _context.Inventories.Update(existing);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/inventories/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteInventory(int id)
        {
            var inventory = await _context.Inventories.FindAsync(id);
            if (inventory == null)
                return NotFound();

            _context.Inventories.Remove(inventory);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
