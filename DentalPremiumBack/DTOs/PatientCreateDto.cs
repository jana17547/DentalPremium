using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace DentalPremiumBack.DTOs
{
    public class PatientCreateDto
    {
       
        [MaxLength(50)]
        public string CardNumber { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string FirstName { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string LastName { get; set; } = string.Empty;

        // Opciono – kasnije se mogu dopuniti
        [MaxLength(13)]
        public string? JMBG { get; set; }

        public DateTime? DateOfBirth { get; set; }

        [EmailAddress]
        public string? Email { get; set; }

        [Phone]
        public string? Phone { get; set; }

        public string? Address { get; set; }

          // Dodatne informacije
        public string? Allergies { get; set; }
        public string? MedicalConditions { get; set; }
        public string? GeneralNotes { get; set; }

    }
}
