using System;
using System.Threading;
using System.Threading.Tasks;
using AutoMapper;
using DentalPremiumBack.DTOs;
using DentalPremiumBack.Models;
using Microsoft.EntityFrameworkCore;
using DentalPremiumBack.Data; 

namespace DentalPremiumBack.Services;

/// <summary>
/// Poslovna logika vezana za odontogram (stanja zuba + crteži).
/// </summary>
public sealed class OdontogramService
{
    private readonly ApplicationDbContext _ctx;
    private readonly IMapper              _map;

    public OdontogramService(ApplicationDbContext ctx, IMapper map)
    {
        _ctx = ctx;
        _map = map;
    }

    /* ------------------------------------------------------------------
     * ➊  Dohvat kompletnog kartona za pacijenta
     * -----------------------------------------------------------------*/
    public async Task<RecordDto> GetRecordAsync(int patientId, CancellationToken ct = default)
    {
        var record = await _ctx.DentalRecords
            .AsNoTracking()
            .Include(r => r.ToothStates)
                .ThenInclude(s => s.Sketches)
            .FirstOrDefaultAsync(r => r.PatientId == patientId, ct)
            ?? throw new InvalidOperationException($"DentalRecord for patient {patientId} not found.");

        return _map.Map<RecordDto>(record);
    }

    /* ------------------------------------------------------------------
     * ➋  Dodavanje novog crteža na konkretan zub
     * -----------------------------------------------------------------*/
        public async Task<SketchReadDto> AddSketchAsync(
            int patientId, int fdiNumber, SketchDto dto, CancellationToken ct = default)
        {
            // 1. Nađi ToothState za taj zub
            var state = await _ctx.ToothStates
                        .Include(s => s.Sketches)
                        .FirstOrDefaultAsync(
                            s => s.DentalRecord.PatientId == patientId &&
                                    s.FdiNumber              == fdiNumber, ct)
                        ?? throw new InvalidOperationException(
                                $"ToothState {fdiNumber} for patient {patientId} not found.");

            // 2. Kreiraj novi ToothSketch
            var sketch = new ToothSketch
            {
                SvgPath = dto.SvgPath,
                Color   = dto.Color,
                WhenAdded   = DateTime.UtcNow,   // <──  odgovara polju  “When”
                State   = state              // <──  navigaciono svojstvo  “State”
            };

            _ctx.ToothSketches.Add(sketch);
            await _ctx.SaveChangesAsync(ct);

            return _map.Map<SketchReadDto>(sketch);
        }

    /* ------------------------------------------------------------------
     * ➌  (opcionalno) promjena statusa ili bilješke za zub
     * -----------------------------------------------------------------*/
    public async Task UpdateToothStateAsync(
        int patientId,
        int fdiNumber,
        string? newStatus,
        string? newNotes,
        CancellationToken ct = default)
    {
        var state = await _ctx.ToothStates
            .FirstOrDefaultAsync(s =>
                    s.DentalRecord.PatientId == patientId &&
                    s.FdiNumber               == fdiNumber, ct)
            ?? throw new InvalidOperationException(
                    $"ToothState {fdiNumber} for patient {patientId} not found.");

        if (newStatus is not null) state.Status = newStatus;
        if (newNotes  is not null) state.Notes  = newNotes;

        await _ctx.SaveChangesAsync(ct);
    }

    /* ------------------------------------------------------------------
     * ➍  (opcionalno) brisanje skice
     * -----------------------------------------------------------------*/
    public async Task DeleteSketchAsync(int sketchId, CancellationToken ct = default)
    {
        var sketch = await _ctx.ToothSketches
            .FirstOrDefaultAsync(s => s.SketchId == sketchId, ct)
            ?? throw new InvalidOperationException($"Sketch {sketchId} not found.");

        _ctx.ToothSketches.Remove(sketch);
        await _ctx.SaveChangesAsync(ct);
    }
}
