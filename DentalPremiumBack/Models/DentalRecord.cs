using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DentalPremiumBack.Models
{
    public class DentalRecord
    {
        [Key]
        public int DentalRecordId { get; set; }

        [ForeignKey("Patient")]
        public int PatientId { get; set; }
        public Patient? Patient { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public string? Notes { get; set; }

        // Svi zubi ovog pacijenta
        public virtual ICollection<Tooth> Teeth { get; set; } = new List<Tooth>();

         public ICollection<ToothState> ToothStates { get; set; }
            = new List<ToothState>();    
    }
}
