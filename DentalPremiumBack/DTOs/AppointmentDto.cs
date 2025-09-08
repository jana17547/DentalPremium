using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace DentalPremiumBack.DTOs
{
    public class AppointmentDto
    {
        public int AppointmentId { get; set; }

        [Required]
        public int PatientId { get; set; }

        [Required]
        public int DoctorId { get; set; }

        [Required]
        public DateTime AppointmentDate { get; set; }

        [Required]
        public TimeSpan AppointmentTime { get; set; }
        
        [Required]
        public int Duration { get; set; } = 60;

        public string? Notes { get; set; }

        [Required]
        public string Status { get; set; } = "Scheduled";
    }
}
