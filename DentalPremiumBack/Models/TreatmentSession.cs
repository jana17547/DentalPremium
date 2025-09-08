using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DentalPremiumBack.Models
{
    public class TreatmentSession
    {
        [Key]
        public int SessionId { get; set; }

        [ForeignKey("DentalRecord")]
        public int DentalRecordId { get; set; }
        public DentalRecord? DentalRecord { get; set; }

        // Informacije o doktoru koji je izvršio tretman
        [Required]
        public int DoctorId { get; set; }
        // Veza ka doktoru, ako imaš model Doctor
        // public virtual Doctor Doctor { get; set; }

        public DateTime SessionDate { get; set; } = DateTime.UtcNow;

        // Ukupna cena sesije (može se obračunati automatski)
        public decimal TotalPrice { get; set; }

        public string? Notes { get; set; }

        public virtual ICollection<ToothTreatment> ToothTreatments { get; set; } = new List<ToothTreatment>();
    }
}
