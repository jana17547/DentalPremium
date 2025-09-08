using System.ComponentModel.DataAnnotations;

namespace DentalPremiumBack.Models
{
    public class Procedure
    {
        [Key]
        public int ProcedureId { get; set; }

        // Npr. "EXT", "FILL", "RCT", "CROWN"
        [Required, MaxLength(10)]
        public string Code { get; set; } = string.Empty;

        [Required, MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required]
        public decimal Price { get; set; }

        [MaxLength(50)]
        public string Category { get; set; } = string.Empty;

        // Boja ili stil koji se koristi u interfejsu
        public string Color { get; set; } = string.Empty;

        // Opcionalno: tekstualni zapis ikonice ili URL do ikonice
        public string? Icon { get; set; }
    }
}
