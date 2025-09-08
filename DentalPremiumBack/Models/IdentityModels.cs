using Microsoft.AspNetCore.Identity;

namespace DentalPremiumBack.Models
{
    public class ApplicationUser : IdentityUser
    {
        // Dodatna polja specifična za doktore
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string? Specialization { get; set; }
        // Dodaj i druga polja po potrebi, npr. slika, radno vreme, itd.
    }
}
