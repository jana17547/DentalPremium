using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace DentalPremiumBack.DTOs
{
    public class PatientDocumentDto
    {
        public int DocumentId { get; set; }
        public int PatientId { get; set; }
        
        [Required, MaxLength(200)]
        public string FilePath { get; set; } = string.Empty;
        
        [MaxLength(50)]
        public string? FileType { get; set; }
        
        public string? Description { get; set; }
        public DateTime UploadDate { get; set; }
    }
}