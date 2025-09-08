using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace DentalPremiumBack.DTOs
{
    public class InvoiceDto
    {
        [Required]
        public int PatientId { get; set; }

        // Opcioni odnos sa pregledom
        public int? AppointmentId { get; set; }

        // Opcioni FK za doktora, ako je potrebno
        public int? DoctorId { get; set; }

        [Required]
        public DateTime IssueDate { get; set; }

        public DateTime? DueDate { get; set; }

        [Required]
        public decimal TotalAmount { get; set; }

        public string? Notes { get; set; }
    }
}
