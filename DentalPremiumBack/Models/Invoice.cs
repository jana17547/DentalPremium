using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DentalPremiumBack.Models
{
    public enum InvoiceStatus
    {
        Unpaid,
        Paid,
        Overdue
    }

    public class Invoice
    {
        [Key]
        public int InvoiceId { get; set; }

        [Required]
        public int PatientId { get; set; }

        // Opcioni odnos ka pregledu
        public int? AppointmentId { get; set; }

        // Opcioni FK za doktora – ako je potrebno
        public int? DoctorId { get; set; }

        [Required]
        public DateTime IssueDate { get; set; }

        public DateTime? DueDate { get; set; }

        [Required]
        public decimal TotalAmount { get; set; }

        [Required]
        public InvoiceStatus Status { get; set; } = InvoiceStatus.Unpaid;

        public string? Notes { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        [ForeignKey("PatientId")]
        public virtual Patient? Patient { get; set; }

        [ForeignKey("AppointmentId")]
        public virtual Appointment? Appointment { get; set; }

        [ForeignKey("DoctorId")]
        public virtual Doctor? Doctor { get; set; }
    }
}
