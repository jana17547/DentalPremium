using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace DentalPremiumBack.DTOs
{ 
      public class ToothTreatmentDto
    {
        public int TreatmentHistoryId { get; set; }
        public int ToothNumber { get; set; }
        public string ToothPart { get; set; } = "Crown"; // Primer: "Crown", "Root1", "Root2", itd.
        public ProcedureDto Procedure { get; set; } = new ProcedureDto();
        public DateTime TreatmentDate { get; set; }
        public decimal Price { get; set; }
        public string? Notes { get; set; }
    }

}