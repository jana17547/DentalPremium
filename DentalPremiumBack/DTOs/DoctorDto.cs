using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace DentalPremiumBack.DTOs
{
    public class DoctorDto
    {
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

        [Required]
        public string UserId { get; set; } = string.Empty;
    }
}
