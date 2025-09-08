using DentalPremiumBack.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DentalPremiumBack.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DashboardController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DashboardController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetDashboardStats()
        {
            var patientsCount = await _context.Patients.CountAsync();
            var appointmentsCount = await _context.Appointments.CountAsync();
            var invoicesTotal = await _context.Invoices
                                    .Where(i => i.Status == Models.InvoiceStatus.Paid)
                                    .SumAsync(i => (decimal?)i.TotalAmount) ?? 0;

            var data = new 
            {
                PatientsCount = patientsCount,
                AppointmentsCount = appointmentsCount,
                TotalRevenue = invoicesTotal
            };

            return Ok(data);
        }
    }
}
