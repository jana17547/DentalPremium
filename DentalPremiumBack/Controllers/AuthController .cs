using DentalPremiumBack.Data;
using DentalPremiumBack.DTOs;
using DentalPremiumBack.Models;
using DentalPremiumBack.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace DentalPremiumBack.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly TokenService _tokenService;
        private readonly ApplicationDbContext _context;

        public AuthController(UserManager<ApplicationUser> userManager, TokenService tokenService, ApplicationDbContext context)
        {
            _userManager = userManager;
            _tokenService = tokenService;
            _context = context;
        }

        // POST: api/auth/register
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto registerDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            // Kreiramo ApplicationUser
            var user = new ApplicationUser
            {
                UserName = registerDto.Email,
                Email = registerDto.Email,
                FirstName = registerDto.FirstName,
                LastName = registerDto.LastName
            };
            

            var result = await _userManager.CreateAsync(user, registerDto.Password);
            if (!result.Succeeded)
                return BadRequest(result.Errors);

            // Dodavanje korisnika u rolu "Doctor"
            var roleResult = await _userManager.AddToRoleAsync(user, registerDto.Role); //ili administrator
            if (!roleResult.Succeeded)
                return BadRequest(roleResult.Errors);

            if(registerDto.Role.Equals("Doktor", StringComparison.OrdinalIgnoreCase))
            {
                var doctor = new Doctor
                {
                    Specialization = registerDto.Specialization,
                    UserId = user.Id,
                    FirstName = user.FirstName ?? "",
                    LastName = user.LastName ?? "",
                    Email = user.Email,
                    Phone = user.PhoneNumber 
                };

                _context.Doctors.Add(doctor);
                await _context.SaveChangesAsync();
            }

            var token = await _tokenService.GenerateTokenAsync(user);
            return Ok(new { Message = "Korisnik uspešno registrovan" });
        }

        // POST: api/auth/login
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto loginDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var user = await _userManager.FindByEmailAsync(loginDto.Email);
            if (user == null)
                return Unauthorized("Nevažeći podaci");

            var isValid = await _userManager.CheckPasswordAsync(user, loginDto.Password);
            if (!isValid)
                return Unauthorized("Nevažeći podaci");

            // Pozivamo novu metodu za generisanje tokena
            var token = await _tokenService.GenerateTokenAsync(user);
            return Ok(new { Token = token });
        }

        // POST: api/auth/changePassword
        [Authorize]
        [HttpPost("changePassword")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto changePasswordDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            // Preuzimamo trenutno ulogovanog korisnika
            var testUser = await _userManager.FindByIdAsync("74ed6194-ee11-4815-93de-d7d6742cb86b");
            if (testUser == null)
            {
                Console.WriteLine("Test user not found by ID in the current DB context");
            }
            else
            {
                Console.WriteLine($"Test user found: {testUser.Email}");
            }

            var user = await _userManager.GetUserAsync(HttpContext.User);
            if (user == null)
                return Unauthorized("Korisnik nije autentifikovan.");

            // Promena lozinke
            var result = await _userManager.ChangePasswordAsync(user, changePasswordDto.CurrentPassword, changePasswordDto.NewPassword);
            if (!result.Succeeded)
            {
                foreach (var error in result.Errors)
                {
                    ModelState.AddModelError("", error.Description);
                }
                return BadRequest(ModelState);
            }


            
            var token = await _tokenService.GenerateTokenAsync(user);

            return Ok(new { Message = "Lozinka uspešno promenjena", Token = token });
        }

    }
}
