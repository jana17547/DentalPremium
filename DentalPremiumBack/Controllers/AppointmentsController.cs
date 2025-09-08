using System;
using System.Threading.Tasks;
using DentalPremiumBack.Data;
using DentalPremiumBack.DTOs;
using DentalPremiumBack.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DentalPremiumBack.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AppointmentsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AppointmentsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/appointments
        [HttpGet]
        public async Task<IActionResult> GetAppointments()
        {
            var appointments = await _context.Appointments
                                    .Include(a => a.Patient)
                                    .Include(a => a.Doctor)
                                    .ToListAsync();
            return Ok(appointments);
        }

        // GET: api/appointments/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetAppointment(int id)
        {
            var appointment = await _context.Appointments
                                    .Include(a => a.Patient)
                                    .Include(a => a.Doctor)
                                    .FirstOrDefaultAsync(a => a.AppointmentId == id);
            if (appointment == null)
                return NotFound();
            return Ok(appointment);
        }

        // // POST: api/appointments
        // [HttpPost]
        // public async Task<IActionResult> CreateAppointment([FromBody] AppointmentDto dto)
        // {
        //     if (!ModelState.IsValid)
        //         return BadRequest(ModelState);

        //     var appointment = new Appointment
        //     {
        //         PatientId = dto.PatientId,
        //         DoctorId = dto.DoctorId,
        //         AppointmentDate = dto.AppointmentDate,
        //         AppointmentTime = dto.AppointmentTime,
        //         Notes = dto.Notes,
        //         Status = AppointmentStatus.Scheduled,
        //         CreatedAt = DateTime.UtcNow,
        //         UpdatedAt = DateTime.UtcNow
        //     };

        //     _context.Appointments.Add(appointment);
        //     await _context.SaveChangesAsync();

        //     return CreatedAtAction(nameof(GetAppointment), new { id = appointment.AppointmentId }, appointment);
        // }
        // DTO koji sadrži podatke o terminu i opcionalne podatke za novog pacijenta


        private async Task<string> GenerateNextCardNumberAsync()
        {
            // Dohvatite poslednjeg pacijenta sortirajući po PatientId u opadajućem redosledu
            var lastPatient = await _context.Patients
                .OrderByDescending(p => p.PatientId)
                .FirstOrDefaultAsync();

            int lastNumber = 0;
            if (lastPatient != null && !string.IsNullOrWhiteSpace(lastPatient.CardNumber))
            {
                if (!int.TryParse(lastPatient.CardNumber, out lastNumber))
                {
                    lastNumber = 0;
                }
            }

            int newNumber = lastNumber + 1;
            // Formatiramo broj tako da ima, na primer, 5 cifara sa vodećim nulama, npr. "00001"
            return newNumber.ToString("D5");
        }
        public class AppointmentCreateRequest
        {
            public AppointmentDto AppointmentDto { get; set; } = new AppointmentDto();
            public PatientCreateDto? NewPatientDto { get; set; }
        }
        
        [HttpPost]
        public async Task<IActionResult> CreateAppointment([FromBody] AppointmentCreateRequest request)
        {
            try
            {
                Patient patient;
                var appointmentDto = request.AppointmentDto;
                
                // Ako su podaci za novog pacijenta prosleđeni, kreiramo novog pacijenta
                if (request.NewPatientDto != null)
                {
                   // Ako broj kartona nije prosleđen, generišemo ga ručno
                    if (string.IsNullOrWhiteSpace(request.NewPatientDto.CardNumber))
                    {
                        request.NewPatientDto.CardNumber = await GenerateNextCardNumberAsync();
                    }
                    patient = new Patient
                    {
                        CardNumber = string.IsNullOrWhiteSpace(request.NewPatientDto.CardNumber)
                                        ? null!  // Koristimo null-forgiving operator, a vrednost će biti generisana na nivou baze
                                        : request.NewPatientDto.CardNumber,
                        FirstName = request.NewPatientDto.FirstName,
                        LastName = request.NewPatientDto.LastName,
                        JMBG = request.NewPatientDto.JMBG,
                        DateOfBirth = request.NewPatientDto.DateOfBirth,
                        Email = request.NewPatientDto.Email,
                        Phone = request.NewPatientDto.Phone,
                        Address = request.NewPatientDto.Address,
                        Allergies = request.NewPatientDto.Allergies,
                        MedicalConditions = request.NewPatientDto.MedicalConditions,
                        GeneralNotes = request.NewPatientDto.GeneralNotes,
                        CreatedAt = DateTime.UtcNow,
                        UpdatedAt = DateTime.UtcNow
                    };
                    
                    _context.Patients.Add(patient);
                    await _context.SaveChangesAsync(); // Generiše se PatientId i, ako je konfigurisan, automatski dodeljuje CardNumber
                    
                    // Kreiramo DentalRecord (karton) za novog pacijenta
                    var dentalRecord = new DentalRecord
                    {
                        PatientId = patient.PatientId,
                        CreatedAt = DateTime.UtcNow,
                        Notes = string.Empty
                    };
                    
                    _context.DentalRecords.Add(dentalRecord);
                    await _context.SaveChangesAsync();
                    
                    // Povezujemo DentalRecord sa pacijentom
                    patient.DentalRecord = dentalRecord;
                    
                    // Postavljamo AppointmentDto da koristi novokreirani PatientId
                    appointmentDto.PatientId = patient.PatientId;
                }
                else
                {
                    // Ako radimo sa postojećim pacijentom, tražimo ga po ID-ju
                    patient = await _context.Patients
                        .Include(p => p.DentalRecord)
                        .FirstOrDefaultAsync(p => p.PatientId == appointmentDto.PatientId)
                        ?? throw new ArgumentException(
                                "Pacijent nije pronađen, a podaci za novog pacijenta nisu prosleđeni.",
                                nameof(appointmentDto.PatientId));
                    
                    // Ako pacijent nema DentalRecord, kreiramo ga
                    if (patient.DentalRecord == null)
                    {
                        var dentalRecord = new DentalRecord
                        {
                            PatientId = patient.PatientId,
                            CreatedAt = DateTime.UtcNow,
                            Notes = string.Empty
                        };

                        _context.DentalRecords.Add(dentalRecord);
                        await _context.SaveChangesAsync();
                        patient.DentalRecord = dentalRecord;
                    }
                }
                
                // Provera da li postoji doktor sa prosleđenim DoctorId
                var doctor = await _context.Doctors.FindAsync(appointmentDto.DoctorId);
                if (doctor == null)
                {
                    throw new ArgumentException("Doktor nije pronađen.", nameof(appointmentDto.DoctorId));
                }
                
                // Mapiranje podataka iz AppointmentDto u Appointment entitet
                Appointment appointment = new Appointment
                {
                    PatientId = appointmentDto.PatientId,
                    DoctorId = appointmentDto.DoctorId,
                    AppointmentDate = appointmentDto.AppointmentDate,
                    AppointmentTime = appointmentDto.AppointmentTime,
                    Duration = appointmentDto.Duration,
                    Notes = appointmentDto.Notes,
                    // Konverzija stringa u enum; ako parsiranje ne uspe, podrazumeva se Scheduled
                    Status = Enum.TryParse<AppointmentStatus>(appointmentDto.Status, out var status)
                                ? status
                                : AppointmentStatus.Scheduled,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };
                
                _context.Appointments.Add(appointment);
                await _context.SaveChangesAsync();
                
                return Ok(appointment);
            }
            catch (Exception ex)
            {
                // Vratite odgovarajući HTTP status uz poruku greške
                return BadRequest(new { error = ex.Message });
            }
        }
        // PUT: api/appointments/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateAppointment(int id, [FromBody] AppointmentDto dto)
        {
            var appointment = await _context.Appointments.FindAsync(id);
            if (appointment == null)
                return NotFound();

            appointment.PatientId = dto.PatientId;
            appointment.DoctorId = dto.DoctorId;
            appointment.AppointmentDate = dto.AppointmentDate;
            appointment.AppointmentTime = dto.AppointmentTime;
            appointment.Notes = dto.Notes;
            appointment.UpdatedAt = DateTime.UtcNow;

            _context.Appointments.Update(appointment);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/appointments/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAppointment(int id)
        {
            var appointment = await _context.Appointments.FindAsync(id);
            if (appointment == null)
                return NotFound();

            _context.Appointments.Remove(appointment);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
