using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DentalPremiumBack.Models
{
    public class PatientDocument
    {
        [Key]
        public int DocumentId { get; set; }

        [Required]
        public int PatientId { get; set; }

        // Putanja do fajla (npr. "/uploads/patient123/image1.jpg")
        [Required, MaxLength(200)]
        public string FilePath { get; set; } = string.Empty;

        // Tip fajla, npr. "image/jpeg" ili "video/mp4"
        [MaxLength(50)]
        public string? FileType { get; set; }

        // Opcioni opis fajla
        public string? Description { get; set; }

        public DateTime UploadDate { get; set; } = DateTime.UtcNow;

        [ForeignKey("PatientId")]
        public virtual Patient? Patient { get; set; }
    }
}
