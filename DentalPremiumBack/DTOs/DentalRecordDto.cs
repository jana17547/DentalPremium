using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace DentalPremiumBack.DTOs
{
    public class DentalRecordDto
    {
        public int DentalRecordId { get; set; }
        public int PatientId { get; set; }
        public string? Notes { get; set; }
        public List<ToothDto> Teeth { get; set; } = new List<ToothDto>();
    }
}