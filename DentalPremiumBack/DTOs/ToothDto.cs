using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace DentalPremiumBack.DTOs
{ 
      public class ToothDto
    {
        public int ToothId { get; set; }
        public int ToothNumber { get; set; }
        public string Status { get; set; } = "Healthy"; // npr. "Healthy", "Filled", "Crowned", "Extracted"
        public string? ImagePath { get; set; }
        public string CrownImagePath { get; set; } = "";
        public string RootImagePath  { get; set; } = "";
        public string? Notes { get; set; }
        public List<ToothTreatmentDto> Treatments { get; set; } = new List<ToothTreatmentDto>();
    }

}