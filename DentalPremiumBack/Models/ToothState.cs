using System.ComponentModel.DataAnnotations;

namespace DentalPremiumBack.Models;

public class ToothState
{
    [Key] public int StateId { get; set; }

    [Required]
    public int DentalRecordId { get; set; }
    public DentalRecord DentalRecord { get; set; } = default!;
    [Required]
    public int FdiNumber { get; set; }
    public ToothMaster Master { get; set; } = default!;

     [Required, MaxLength(50)]
    public string Status { get; set; } = "Healthy";
    public string? Notes  { get; set; }

    public ICollection<ToothSketch> Sketches { get; set; } = new List<ToothSketch>();
}
