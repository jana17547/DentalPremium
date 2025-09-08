using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace DentalPremiumBack.DTOs
{ 
    public class ProcedureDto
    {
        public int ProcedureId { get; set; }
        public string Code { get; set; } = string.Empty; // npr. "EXT", "FILL", "RCT", "CROWN"
        public string Name { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string Category { get; set; } = string.Empty;
        public string Color { get; set; } = string.Empty;
        public string? Icon { get; set; }
    }


}