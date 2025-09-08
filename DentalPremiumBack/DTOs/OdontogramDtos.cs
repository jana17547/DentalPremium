using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace DentalPremiumBack.DTOs
{
    /// <summary>
    /// DTO koji stiže sa front-enda kada lekar završi jedno slobodno crtanje.
    /// </summary>
    public record SketchDto
    (
        string SvgPath,   // “M10 2 L14 8 …”  –  jedna SVG polyline/path komanda
        string Color      // heks string npr. “#ff0000”
    );

    /// <summary>
    /// DTO koji backend vraća ka front-endu za postojeće crteže.
    /// </summary>
    public record SketchReadDto
    (
        int      SketchId,
        string   SvgPath,
        string   Color,
        DateTime When                             // UTC vreme kada je snimljen
    );

    /// <summary>
    /// DTO jednog zuba (stanje + svi crteži).
    /// </summary>
    public record ToothStateDto
    (
        int                       FdiNumber,      // 11 … 48
        string                    Status,         // npr. “Healthy”, “Implant” …
        string?                   Notes,
        IEnumerable<SketchReadDto> Sketches
    );

    /// <summary>
    /// DTO kompletnog dentalnog kartona za pacijenta.
    /// </summary>
    public record RecordDto
    (
        int                         PatientId,
        IEnumerable<ToothStateDto>  States        // uvek 32 zapisa
    );

}