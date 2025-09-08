using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DentalPremiumBack.Models;

public class ToothMaster
{
    [Key] public int FdiNumber { get; set; }     // 11-48
    [Required]
    public string SvgId { get; set; } = default!; // npr. "t11"

     public ICollection<ToothState> States { get; set; } = new List<ToothState>();
}
