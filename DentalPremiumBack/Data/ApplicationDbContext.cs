using DentalPremiumBack.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace DentalPremiumBack.Data
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // DbSet-ovi za tvoje entitete
        public DbSet<Patient> Patients { get; set; }
        public DbSet<Doctor> Doctors { get; set; }
        public DbSet<Appointment> Appointments { get; set; }
        public DbSet<Invoice> Invoices { get; set; }
        public DbSet<PatientDocument> PatientDocuments { get; set; }
        public DbSet<Inventory> Inventories { get; set; }
        public DbSet<EquipmentMaintenance> EquipmentMaintenances { get; set; }        

        public DbSet<DentalRecord> DentalRecords { get; set; }
        public DbSet<Tooth> Teeth { get; set; }
        public DbSet<ToothTreatment> ToothTreatments { get; set; }
        public DbSet<Procedure> Procedures { get; set; }
        public DbSet<TreatmentSession> TreatmentSessions {get; set;}
        public DbSet<ToothMaster> ToothMasters   => Set<ToothMaster>();
        public DbSet<ToothState>  ToothStates    => Set<ToothState>();
        public DbSet<ToothSketch> ToothSketches  => Set<ToothSketch>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
            {
                  // Poziv osnovne konfiguracije Identity entiteta
                  base.OnModelCreating(modelBuilder);

                  // seed 32 zuba (11-18 … 48)
                  var masterSeed = Enumerable
                   .Range(11, 38)
                   .Where(n => !(n % 10 == 9 || n % 10 == 0))
                   .Select(n => new ToothMaster { FdiNumber = n, SvgId = $"t{n}"});
                   modelBuilder.Entity<ToothMaster>().HasData(masterSeed);

                   modelBuilder.Entity<ToothState>()
                   .HasIndex(s => new { s.DentalRecordId, s.FdiNumber })
                   .IsUnique();
                  
                  modelBuilder.Entity<ToothState>()
                  .HasOne(ts => ts.DentalRecord)
                  .WithMany(dr => dr.ToothStates)
                  .HasForeignKey(ts => ts.DentalRecordId)
                  .OnDelete(DeleteBehavior.Cascade);

                   modelBuilder.Entity<ToothState>()
                  .HasOne(ts => ts.Master)
                  .WithMany(m => m.States)
                  .HasForeignKey(ts => ts.FdiNumber)
                  .HasPrincipalKey(tm => tm.FdiNumber)
                  .OnDelete(DeleteBehavior.Restrict);
                  
                      /* (opciono) jedinstveni indeks: jedan zapis po zubu u kartonu */
                  modelBuilder.Entity<ToothState>()
                        .HasIndex(ts => new { ts.DentalRecordId, ts.FdiNumber })
                        .IsUnique();


                  // Konfiguracija entiteta Patient
                  modelBuilder.Entity<Patient>(entity =>
                  {
                        entity.HasIndex(p => p.CardNumber).IsUnique();
                        // Konfiguracija svojstva CardNumber sa default vrednošću generisanom iz sekvence
                        entity.Property(p => p.CardNumber)
                              .IsRequired()
                              .HasMaxLength(50);


                        entity.Property(p => p.FirstName)
                        .IsRequired()
                        .HasMaxLength(100);
                        entity.Property(p => p.LastName)
                        .IsRequired()
                        .HasMaxLength(100);
                        entity.Property(p => p.JMBG)
                        .HasMaxLength(13);
                  });

                  // Konfiguracija entiteta Doctor
                  modelBuilder.Entity<Doctor>(entity =>
                  {
                        entity.Property(d => d.FirstName)
                        .IsRequired()
                        .HasMaxLength(100);
                        entity.Property(d => d.LastName)
                        .IsRequired()
                        .HasMaxLength(100);
                  });

                  // Konfiguracija entiteta Appointment
                  modelBuilder.Entity<Appointment>(entity =>
                  {
                        entity.Property(a => a.AppointmentDate).IsRequired();
                        entity.Property(a => a.AppointmentTime).IsRequired();
                        entity.HasOne(a => a.Patient)
                        .WithMany(p => p.Appointments)
                        .HasForeignKey(a => a.PatientId)
                        .OnDelete(DeleteBehavior.Cascade);
                        entity.HasOne(a => a.Doctor)
                        .WithMany(d => d.Appointments)
                        .HasForeignKey(a => a.DoctorId)
                        .OnDelete(DeleteBehavior.Restrict);
                  });

                  // Konfiguracija entiteta Invoice
                  modelBuilder.Entity<Invoice>(entity =>
                  {
                        entity.Property(i => i.IssueDate).IsRequired();
                        entity.Property(i => i.TotalAmount).IsRequired();
                        entity.HasOne(i => i.Patient)
                        .WithMany(p => p.Invoices)
                        .HasForeignKey(i => i.PatientId)
                        .OnDelete(DeleteBehavior.Cascade);
                        entity.HasOne(i => i.Appointment)
                        .WithMany()
                        .HasForeignKey(i => i.AppointmentId)
                        .OnDelete(DeleteBehavior.SetNull);
                        entity.HasOne(i => i.Doctor)
                        .WithMany(d => d.Invoices)
                        .HasForeignKey(i => i.DoctorId)
                        .OnDelete(DeleteBehavior.SetNull);
                  });

                  // Konfiguracija entiteta PatientDocument
                  modelBuilder.Entity<PatientDocument>(entity =>
                  {
                        entity.Property(pd => pd.FilePath).IsRequired();
                        entity.HasOne(pd => pd.Patient)
                        .WithMany(p => p.Documents)
                        .HasForeignKey(pd => pd.PatientId)
                        .OnDelete(DeleteBehavior.Cascade);
                  });

                  // Konfiguracija entiteta Inventory
                  modelBuilder.Entity<Inventory>(entity =>
                  {
                        entity.Property(i => i.Name).IsRequired().HasMaxLength(100);
                        entity.Property(i => i.Quantity).IsRequired();
                        entity.Property(i => i.ReorderLevel).IsRequired();
                  });

                  // Konfiguracija entiteta EquipmentMaintenance
                  modelBuilder.Entity<EquipmentMaintenance>(entity =>
                  {
                        entity.Property(em => em.ServiceDate).IsRequired();
                        entity.HasOne(em => em.Inventory)
                        .WithMany(i => i.EquipmentMaintenances)
                        .HasForeignKey(em => em.InventoryId)
                        .OnDelete(DeleteBehavior.Cascade);
                  });

                  // Konfiguracija novog entiteta DentalRecord
                  modelBuilder.Entity<DentalRecord>(entity =>
                  {
                        entity.HasOne(dr => dr.Patient)
                        .WithOne(p => p.DentalRecord)
                        .HasForeignKey<DentalRecord>(dr => dr.PatientId)
                        .OnDelete(DeleteBehavior.Cascade);
                  });

                  // Konfiguracija entiteta Tooth
                  modelBuilder.Entity<Tooth>(entity =>
                  {
                        entity.Property(t => t.ToothNumber).IsRequired();
                        // Veza ka DentalRecord
                        entity.HasOne(t => t.DentalRecord)
                        .WithMany(dr => dr.Teeth)
                        .HasForeignKey(t => t.DentalRecordId)
                        .OnDelete(DeleteBehavior.Cascade);
                  });

                  // Konfiguracija entiteta ToothTreatment
                  modelBuilder.Entity<ToothTreatment>(entity =>
                  {
                        entity.Property(tt => tt.TreatmentDate).IsRequired();

                        entity.Property(tt => tt.Price).IsRequired();

                        // Veza ka Procedure
                        entity.HasOne(tt => tt.Procedure)
                        .WithMany()
                        .HasForeignKey(tt => tt.ProcedureId)
                        .OnDelete(DeleteBehavior.Restrict);
                  });

                  // Konfiguracija entiteta Procedure
                  modelBuilder.Entity<Procedure>(entity =>
                  {
                        entity.Property(p => p.Code)
                        .IsRequired()
                        .HasMaxLength(10);
                        entity.Property(p => p.Name)
                        .IsRequired()
                        .HasMaxLength(100);
                        entity.Property(p => p.Price).IsRequired();
                        entity.Property(p => p.Category)
                        .HasMaxLength(50);
                        entity.Property(p => p.Color)
                        .HasMaxLength(50);
                  });
            }
    }
}
