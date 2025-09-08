using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace DentalPremiumBack.DTOs
{
    public class PatientDetailDto
    {
        public int PatientId { get; set; }
        public string CardNumber { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string? JMBG { get; set; }
        public DateTime? DateOfBirth { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? Address { get; set; }
        public string? Allergies { get; set; }
        public string? MedicalConditions { get; set; }
        public string? GeneralNotes { get; set; } 
        public DentalRecordDto DentalRecord { get; set; } = new DentalRecordDto();
       
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }
}
