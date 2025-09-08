using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DentalPremiumBack.Models
{
    public class Tooth
    {
        [Key]
        public int ToothId { get; set; }

        [ForeignKey("DentalRecord")]
        public int DentalRecordId { get; set; }
        public DentalRecord? DentalRecord { get; set; }

        // Broj zuba prema FDI sistemu (npr. 11, 12, ... ili 18, 17, ...)
        public int ToothNumber { get; set; }

        // Trenutni status zuba – npr. "Healthy", "Filled", "Crowned", "Extracted"
        [MaxLength(50)]
        public string Status { get; set; } = "Healthy";

        // Putanja do slike zuba (ako se koristi prilagođeni prikaz)
        public string? ImagePath { get; set; }

        // CrownImagePath čuva sliku krune (gornji deo), 
        // RootImagePath čuva sliku korena (donji deo).
        public string? CrownImagePath { get; set; }
        public string? RootImagePath  { get; set; }

        public string? Notes { get; set; }

        // Evidencija tretmana na ovom zubu
        public virtual ICollection<ToothTreatment> Treatments { get; set; } = new List<ToothTreatment>();
    }
}
