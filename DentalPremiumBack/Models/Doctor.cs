using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DentalPremiumBack.Models
{
    public class Doctor
    {
        [Key]
        public int DoctorId { get; set; }

        [Required]
        [MaxLength(100)]
        public string FirstName { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string LastName { get; set; } = string.Empty;

        [EmailAddress]
        public string? Email { get; set; }

        [Phone]
        public string? Phone { get; set; }

        public string? Specialization { get; set; }

        // Strani ključ koji povezuje doktora sa ApplicationUser
       [Required]
        public string UserId { get; set; } = string.Empty;

        // Navigaciona svojstva
        [ForeignKey("UserId")]
        public virtual ApplicationUser User { get; set; } = null!;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Navigacijska svojstva
        public virtual ICollection<Appointment> Appointments { get; set; } = new List<Appointment>();
        //public virtual ICollection<TreatmentHistory> TreatmentHistories { get; set; } = new List<TreatmentHistory>();

        // Opcionalno: veza sa fakturama
        public virtual ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
    }
}
