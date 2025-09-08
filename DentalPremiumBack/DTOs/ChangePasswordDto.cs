using System.ComponentModel.DataAnnotations;

namespace DentalPremiumBack.DTOs
{
    public class ChangePasswordDto
    {
        [Required(ErrorMessage = "Trenutna lozinka je obavezna.")]
        public string CurrentPassword { get; set; }

        [Required(ErrorMessage = "Nova lozinka je obavezna.")]
        public string NewPassword { get; set; }

        [Required(ErrorMessage = "Potvrda lozinke je obavezna.")]
        [Compare("NewPassword", ErrorMessage = "Nova lozinka i potvrda lozinke se ne poklapaju.")]
        public string ConfirmPassword { get; set; }
    }
}
