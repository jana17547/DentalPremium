using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace DentalPremiumBack.DTOs
{ 
    public class ToothImageDto
{
    [Required]
    public string? Part { get; set; }      // "crown" ili "root"
    [Required]
    public string? ImageBase64 { get; set; }
} 
}
