using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

namespace DentalPremiumBack.Models
{
    // Kreiramo jedinstveni indeks na CardNumber
    [Index(nameof(CardNumber), IsUnique = true)]
    public class Patient
    {
        [Key]
        public int PatientId { get; set; }

        [Required]
        [MaxLength(50)]
        public string CardNumber { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string FirstName { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string LastName { get; set; } = string.Empty;

        // JMBG se može uneti kasnije, pa je nullable
        [MaxLength(13)]
        public string? JMBG { get; set; }

        public DateTime? DateOfBirth { get; set; }
        
        [EmailAddress]
        public string? Email { get; set; }
        
        [Phone]
        public string? Phone { get; set; }
        
        public string? Address { get; set; }
        
        // public string? MedicalHistory { get; set; } //???

        // Dodatne informacije
        public string? Allergies { get; set; }
        public string? MedicalConditions { get; set; }
        public string? GeneralNotes { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Navigaciona svojstva
        public virtual DentalRecord? DentalRecord { get; set; }

        public virtual ICollection<PatientDocument> Documents { get; set; } = new List<PatientDocument>();
        public virtual ICollection<Appointment> Appointments { get; set; } = new List<Appointment>();
        public virtual ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
    }
}
