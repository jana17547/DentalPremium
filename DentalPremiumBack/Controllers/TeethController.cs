using DentalPremiumBack.Data;
using DentalPremiumBack.DTOs;
using DentalPremiumBack.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DentalPremiumBack.Controllers
{
    [ApiController]
    [Route("api/Teeth")]
    public class TeethController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IWebHostEnvironment   _env;

        public TeethController(ApplicationDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env     = env;
        }

        [HttpPut("{toothId}/image")]
        public async Task<IActionResult> UploadToothImage(int toothId, [FromBody] ToothImageDto dto)
        {
            var tooth = await _context.Teeth.FindAsync(toothId);
            if (tooth == null) return NotFound();

            // 1) dekodiraj base64
            var bytes = Convert.FromBase64String(dto.ImageBase64);

            // 2) snimi na disk
            var folder = Path.Combine(_env.WebRootPath, "tooth-images");
            Directory.CreateDirectory(folder);

            var fileName = $"{toothId}_{dto.Part}_{DateTime.UtcNow.Ticks}.png";
            var fullPath = Path.Combine(folder, fileName);
            await System.IO.File.WriteAllBytesAsync(fullPath, bytes);

            // 3) upiši u model
            var relative = $"/tooth-images/{fileName}";
            if (dto.Part == "crown")
                tooth.CrownImagePath = relative;
            else if (dto.Part == "root")
                tooth.RootImagePath = relative;

            await _context.SaveChangesAsync();
            return NoContent();
        }


        [HttpPut("{patientId}/teeth/{toothNumber}/image")]
        public async Task<IActionResult> UpdateToothImage(
            int patientId,
            int toothNumber,
            [FromBody] UpdateToothImageDto dto)
        {
            // 1) Nađi pacijenta + njegov DentalRecord:
            var record = await _context.DentalRecords
                .FirstOrDefaultAsync(dr => dr.PatientId == patientId);
            if (record == null) return NotFound("DentalRecord");

            // 2) Nađi zub:
            var tooth = await _context.Teeth
                .FirstOrDefaultAsync(t => t.DentalRecordId == record.DentalRecordId
                                    && t.ToothNumber == toothNumber);
            if (tooth == null) return NotFound("Tooth");

            // 3) Odvoji Base64 deo:
            var base64 = dto.Base64Image
                .Replace("data:image/png;base64,", "")
                .Replace("data:image/jpeg;base64,", "");
                
            var bytes = Convert.FromBase64String(base64);

            // 4) Odredi direktorijum i ime fajla:
            var dir = Path.Combine(_env.WebRootPath, "teeth", patientId.ToString());
            if (!Directory.Exists(dir)) Directory.CreateDirectory(dir);

            var filename = dto.Part == "crown"
                ? $"{toothNumber}_crown.png"
                : $"{toothNumber}_root.png";
            var full = Path.Combine(dir, filename);

            // 5) Snimi fajl:
            await System.IO.File.WriteAllBytesAsync(full, bytes);

            // 6) Ažuriraj putanju u bazi:
            var publicPath = Path.Combine("/teeth", patientId.ToString(), filename).Replace("\\", "/");
            if (dto.Part == "crown") tooth.CrownImagePath = publicPath;
            else tooth.RootImagePath = publicPath;

            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
