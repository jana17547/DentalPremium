using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace DentalPremiumBack.DTOs
{ 
    public class TreatmentSessionDto
    {
        public int SessionId { get; set; }
        public int DentalRecordId { get; set; }
        public int DoctorId { get; set; }
        public DateTime SessionDate { get; set; }
        public decimal TotalPrice { get; set; }
        public string? Notes { get; set; }
        public List<ToothTreatmentDto> ToothTreatments { get; set; } = new List<ToothTreatmentDto>();
    }
}