using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DentalPremiumBack.Models
{
    public class EquipmentMaintenance
    {
        [Key]
        public int MaintenanceId { get; set; }

        [Required]
        public int InventoryId { get; set; }

        [Required]
        public DateTime ServiceDate { get; set; }

        public DateTime? NextServiceDate { get; set; }

        public string? Notes { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Veza ka inventaru
        [ForeignKey("InventoryId")]
        public virtual Inventory? Inventory { get; set; }
    }
}
