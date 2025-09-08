// Controllers/PatientsController.cs
using DentalPremiumBack.Data;
using DentalPremiumBack.DTOs;
using DentalPremiumBack.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using DentalPremiumBack.Helpers;

namespace DentalPremiumBack.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PatientsController : ControllerBase
    {
        private readonly IWebHostEnvironment _env;
        private readonly ApplicationDbContext _context;

        public PatientsController(ApplicationDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        private string BaseUrl(HttpRequest req)
    => $"{req.Scheme}://{req.Host}";

        // GET: api/Patients
      // GET: api/Patients
        [HttpGet]
        public async Task<ActionResult<IEnumerable<PatientDetailDto>>> GetPatients()
        {
            // 1) baza URL-a trenutnog zahteva, npr. "http://localhost:5107"
            string baseUrl = $"{Request.Scheme}://{Request.Host}";

            var patients = await _context.Patients
                .Include(p => p.DentalRecord)
                    .ThenInclude(dr => dr.Teeth)
                        .ThenInclude(t => t.Treatments)
                            .ThenInclude(tt => tt.Procedure)
                .ToListAsync();

            var patientDtos = new List<PatientDetailDto>();

            foreach (var p in patients)
            {
                DentalRecordDto? drDto = null;

                if (p.DentalRecord is not null)
                {
                    var toothDtos = new List<ToothDto>();

                    foreach (var t in p.DentalRecord.Teeth ?? new List<Tooth>())
                    {
                        var treatmentDtos = t.Treatments?
                            .Select(tt => new ToothTreatmentDto
                            {
                                TreatmentHistoryId = tt.TreatmentHistoryId,
                                ToothNumber        = tt.ToothNumber,
                                ToothPart          = tt.ToothPart,
                                TreatmentDate      = tt.TreatmentDate,
                                Price              = tt.Price,
                                Notes              = tt.Notes,
                                Procedure = tt.Procedure is null ? null : new ProcedureDto
                                {
                                    ProcedureId = tt.Procedure.ProcedureId,
                                    Code        = tt.Procedure.Code,
                                    Name        = tt.Procedure.Name,
                                    Price       = tt.Procedure.Price,
                                    Category    = tt.Procedure.Category,
                                    Color       = tt.Procedure.Color,
                                    Icon        = tt.Procedure.Icon
                                }
                            })
                            .ToList() ?? new List<ToothTreatmentDto>();

                        var num   = t.ToothNumber;
                        var crown = !string.IsNullOrEmpty(t.CrownImagePath)
                            ? t.CrownImagePath
                            : $"/teeth/{p.PatientId}/{num}.png";
                        var root  = !string.IsNullOrEmpty(t.RootImagePath)
                            ? t.RootImagePath
                            : $"/teeth/{p.PatientId}/{num}g.png";

                        toothDtos.Add(new ToothDto
                        {
                            ToothId        = t.ToothId,
                            ToothNumber    = num,
                            Status         = t.Status,
                            ImagePath      = t.ImagePath,
                            Notes          = t.Notes,
                            Treatments     = treatmentDtos,
                            CrownImagePath = $"{baseUrl}{crown}",
                            RootImagePath  = $"{baseUrl}{root}"
                        });
                    }

                    drDto = new DentalRecordDto
                    {
                        DentalRecordId = p.DentalRecord.DentalRecordId,
                        PatientId      = p.PatientId,
                        Notes          = p.DentalRecord.Notes,
                        Teeth          = toothDtos
                    };
                }

                patientDtos.Add(new PatientDetailDto
                {
                    PatientId        = p.PatientId,
                    CardNumber       = p.CardNumber,
                    FirstName        = p.FirstName,
                    LastName         = p.LastName,
                    DateOfBirth      = p.DateOfBirth,
                    Email            = p.Email,
                    Phone            = p.Phone,
                    Address          = p.Address,
                    Allergies        = p.Allergies,
                    MedicalConditions= p.MedicalConditions,
                    GeneralNotes     = p.GeneralNotes,
                    DentalRecord     = drDto
                });
            }

            return Ok(patientDtos);
        }


   // GET: api/Patients/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<PatientDetailDto>> GetPatient(int id)
        {
            // 1) Dohvati pacijenta + sve povezane entitete
            var patient = await _context.Patients
                .Include(p => p.DentalRecord)
                    .ThenInclude(dr => dr.Teeth)
                        .ThenInclude(t => t.Treatments)
                            .ThenInclude(tt => tt.Procedure)
                .FirstOrDefaultAsync(p => p.PatientId == id);

            if (patient == null)
                return NotFound();

            // 2) Baza URL-a (npr. "http://localhost:5107")
            string baseUrl = $"{Request.Scheme}://{Request.Host}";

            // 3) Mapiraj Teeth → ToothDto
            var toothDtos = patient.DentalRecord?.Teeth.Select(t =>
            {
                var treatmentDtos = t.Treatments?.Select(tt => new ToothTreatmentDto
                {
                    TreatmentHistoryId = tt.TreatmentHistoryId,
                    ToothNumber        = tt.ToothNumber,
                    ToothPart          = tt.ToothPart,
                    TreatmentDate      = tt.TreatmentDate,
                    Price              = tt.Price,
                    Notes              = tt.Notes,
                    Procedure = tt.Procedure == null ? null : new ProcedureDto
                    {
                        ProcedureId = tt.Procedure.ProcedureId,
                        Code        = tt.Procedure.Code,
                        Name        = tt.Procedure.Name,
                        Price       = tt.Procedure.Price,
                        Category    = tt.Procedure.Category,
                        Color       = tt.Procedure.Color,
                        Icon        = tt.Procedure.Icon
                    }
                }).ToList() ?? new List<ToothTreatmentDto>();

                var num   = t.ToothNumber;
                var crown = !string.IsNullOrEmpty(t.CrownImagePath)
                    ? t.CrownImagePath
                    : $"/teeth/{patient.PatientId}/{num}.png";
                var root  = !string.IsNullOrEmpty(t.RootImagePath)
                    ? t.RootImagePath
                    : $"/teeth/{patient.PatientId}/{num}g.png";

                return new ToothDto
                {
                    ToothId        = t.ToothId,
                    ToothNumber    = num,
                    Status         = t.Status,
                    ImagePath      = t.ImagePath,
                    Notes          = t.Notes,
                    Treatments     = treatmentDtos,
                    // ABSOLUTNI URL-ovi
                    CrownImagePath = $"{baseUrl}{crown}",
                    RootImagePath  = $"{baseUrl}{root}"
                };
            }).ToList() ?? new List<ToothDto>();

            // 4) DentalRecord DTO
            var drDto = new DentalRecordDto
            {
                DentalRecordId = patient.DentalRecord!.DentalRecordId,
                PatientId      = patient.PatientId,
                Notes          = patient.DentalRecord.Notes,
                Teeth          = toothDtos
            };

            // 5) Finalni PatientDetailDto
            var dto = new PatientDetailDto
            {
                PatientId        = patient.PatientId,
                CardNumber       = patient.CardNumber,
                FirstName        = patient.FirstName,
                LastName         = patient.LastName,
                DateOfBirth      = patient.DateOfBirth,
                Email            = patient.Email,
                Phone            = patient.Phone,
                Address          = patient.Address,
                Allergies        = patient.Allergies,
                MedicalConditions= patient.MedicalConditions,
                GeneralNotes     = patient.GeneralNotes,
                DentalRecord     = drDto
            };

            return Ok(dto);
        }


        // POST: api/Patients
       // POST: api/Patients
        [HttpPost]
        public async Task<ActionResult<PatientDetailDto>> CreatePatient([FromBody] PatientCreateDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            // ── 1. Kreiranje pacijenta ────────────────────────────────────────────────
            var patient = new Patient
            {
                CardNumber       = dto.CardNumber,
                FirstName        = dto.FirstName,
                LastName         = dto.LastName,
                JMBG             = dto.JMBG,
                DateOfBirth      = dto.DateOfBirth,
                Email            = dto.Email,
                Phone            = dto.Phone,
                Address          = dto.Address,
                Allergies        = dto.Allergies,
                MedicalConditions= dto.MedicalConditions,
                GeneralNotes     = dto.GeneralNotes,
                CreatedAt        = DateTime.UtcNow,
                UpdatedAt        = DateTime.UtcNow
            };
            _context.Patients.Add(patient);
            await _context.SaveChangesAsync();

            // ── 2. Dental-record + default zubi ───────────────────────────────────────
            var dentalRecord = new DentalRecord { PatientId = patient.PatientId, Notes = string.Empty };
            _context.DentalRecords.Add(dentalRecord);
            await _context.SaveChangesAsync();

            var fdi = new[]
            {
                18,17,16,15,14,13,12,11,
                21,22,23,24,25,26,27,28,
                31,32,33,34,35,36,37,38,
                48,47,46,45,44,43,42,41
            };

            var teeth = fdi.Select(n => new Tooth
            {
                DentalRecordId = dentalRecord.DentalRecordId,
                ToothNumber    = n,
                Status         = "Healthy",
                Notes          = null,
                // Relativne putanje se pamte u bazi
                CrownImagePath = $"/teeth/{patient.PatientId}/{n}.png",
                RootImagePath  = $"/teeth/{patient.PatientId}/{n}g.png"
            }).ToList();

            _context.Teeth.AddRange(teeth);
            await _context.SaveChangesAsync();

            // Kopiraj default slike
            ToothImageHelper.CopyDefaultToothImages(patient.PatientId, _env.WebRootPath);

            // ── 3. Sklapanje DTO-a sa APSOLUTNIM URL-ovima ────────────────────────────
            string baseUrl = $"{Request.Scheme}://{Request.Host}";

            var toothDtos = teeth.Select(t => new ToothDto
            {
                ToothId         = t.ToothId,
                ToothNumber     = t.ToothNumber,
                Status          = t.Status,
                ImagePath       = t.ImagePath,
                Notes           = t.Notes,
                Treatments      = new List<ToothTreatmentDto>(),
                CrownImagePath  = $"{baseUrl}{t.CrownImagePath}",      //  http://host/teeth/…
                RootImagePath   = $"{baseUrl}{t.RootImagePath}"
            }).ToList();

            var drDto = new DentalRecordDto
            {
                DentalRecordId = dentalRecord.DentalRecordId,
                PatientId      = patient.PatientId,
                Notes          = dentalRecord.Notes,
                Teeth          = toothDtos
            };

            var patientDto = new PatientDetailDto
            {
                PatientId        = patient.PatientId,
                CardNumber       = patient.CardNumber,
                FirstName        = patient.FirstName,
                LastName         = patient.LastName,
                DateOfBirth      = patient.DateOfBirth,
                Email            = patient.Email,
                Phone            = patient.Phone,
                Address          = patient.Address,
                Allergies        = patient.Allergies,
                MedicalConditions= patient.MedicalConditions,
                GeneralNotes     = patient.GeneralNotes,
                DentalRecord     = drDto
            };

            // ── 4. HTTP 201 + Location header ─────────────────────────────────────────
            return CreatedAtAction(nameof(GetPatient), new { id = patient.PatientId }, patientDto);
        }


        // DELETE: api/Patients/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePatient(int id)
        {
            var patient = await _context.Patients.FindAsync(id);
            if (patient == null)
                return NotFound();

            _context.Patients.Remove(patient);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
