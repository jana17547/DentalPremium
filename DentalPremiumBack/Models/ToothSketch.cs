using System.ComponentModel.DataAnnotations;

namespace DentalPremiumBack.Models;

public class ToothSketch
{
    [Key] public int SketchId { get; set; }
    [Required]
    public int StateId { get; set; }
    public ToothState State { get; set; } = default!;
    [Required]
    public string SvgPath { get; set; } = default!;    // “M10 2 L14 8…”
    [Required]
    public string Color { get; set; } = "#ff0000";
    public DateTime WhenAdded { get; set; } = DateTime.UtcNow;
    public string User { get; set; } = "doctor";
}
