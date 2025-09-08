using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DentalPremiumBack.Models
{
    public class ToothTreatment
    {
        [Key]
        public int TreatmentHistoryId { get; set; }

        // Veza ka sesiji tretmana
        [Required]
        public int SessionId { get; set; }
        [ForeignKey("SessionId")]
        public TreatmentSession? TreatmentSession { get; set; }

        // Broj zuba (npr. 11, 12, …)
        [Required]
        public int ToothNumber { get; set; }

        // Deo zuba (npr. "Crown", "Root1", "Root2")
        [Required, MaxLength(50)]
        public string ToothPart { get; set; } = "Crown";

        // Veza ka proceduri (FK ka tabeli Procedure)
        [Required]
        public int ProcedureId { get; set; }
        [ForeignKey("ProcedureId")]
        public Procedure? Procedure { get; set; }

        [Required]
        public DateTime TreatmentDate { get; set; }

        [Required]
        public decimal Price { get; set; }

        public string? Notes { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
