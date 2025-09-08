using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using DentalPremiumBack.Data;      // Vaš DbContext – ovde npr. ApplicationDbContext
using DentalPremiumBack.DTOs;      // DTO klase, npr. DoctorDto
using DentalPremiumBack.Models;    // Modeli (entiteti) kao što je Doctor

namespace DentalPremiumBack.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DoctorsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DoctorsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/doctors
        [HttpGet]
        public async Task<IActionResult> GetDoctors()
        {
            var doctors = await _context.Doctors.ToListAsync();
            return Ok(doctors);
        }

        // GET: api/doctors/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetDoctor(int id)
        {
            var doctor = await _context.Doctors.FindAsync(id);
            if (doctor == null)
            {
                return NotFound();
            }
            return Ok(doctor);
        }

        // POST: api/doctors
        [HttpPost]
        public async Task<IActionResult> CreateDoctor([FromBody] DoctorDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var doctor = new Doctor
            {
                FirstName = dto.FirstName,
                LastName = dto.LastName,
                Email = dto.Email,
                Phone = dto.Phone,
                Specialization = dto.Specialization,
                UserId = dto.UserId,      // Proslijeđujemo UserId iz DTO-a
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Doctors.Add(doctor);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetDoctor), new { id = doctor.DoctorId }, doctor);
        }

        // PUT: api/doctors/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateDoctor(int id, [FromBody] DoctorDto dto)
        {
            if (id != dto.DoctorId)
            {
                return BadRequest("Doctor ID mismatch.");
            }

            var doctor = await _context.Doctors.FindAsync(id);
            if (doctor == null)
            {
                return NotFound();
            }

            // Ažuriramo podatke doktora
            doctor.FirstName = dto.FirstName;
            doctor.LastName = dto.LastName;
            doctor.Email = dto.Email;
            doctor.Phone = dto.Phone;
            doctor.Specialization = dto.Specialization;
            doctor.UserId = dto.UserId; // ažuriramo i UserId, ako je potrebno
            doctor.UpdatedAt = DateTime.UtcNow;

            _context.Doctors.Update(doctor);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/doctors/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDoctor(int id)
        {
            var doctor = await _context.Doctors.FindAsync(id);
            if (doctor == null)
            {
                return NotFound();
            }

            // Provera da li postoje povezani zapisi
            bool hasAppointments = await _context.Appointments.AnyAsync(a => a.DoctorId == doctor.DoctorId);
            bool hasInvoices = await _context.Invoices.AnyAsync(i => i.DoctorId == doctor.DoctorId);

            if (hasAppointments || hasInvoices)
            {
                return BadRequest("Doctor cannot be deleted because there are related records.");
            }

            _context.Doctors.Remove(doctor);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
