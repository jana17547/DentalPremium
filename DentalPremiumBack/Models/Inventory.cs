using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace DentalPremiumBack.Models
{
    // Enum za tip inventara
    public enum InventoryItemType
    {
        Consumable,
        Equipment
    }

    public class Inventory
    {
        [Key]
        public int InventoryId { get; set; }

        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required]
        public InventoryItemType ItemType { get; set; }

        [Required]
        public int Quantity { get; set; }

        [Required]
        public int ReorderLevel { get; set; }

        public DateTime? LastRestockDate { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Veza ka evidenciji održavanja
        public virtual ICollection<EquipmentMaintenance> EquipmentMaintenances { get; set; } = new List<EquipmentMaintenance>();
    }
}
