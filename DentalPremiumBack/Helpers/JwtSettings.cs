namespace DentalPremiumBack.Helpers
{
    public class JwtSettings
    {
        // Tajni ključ koji se koristi za potpisivanje tokena
        public string Key { get; set; } = string.Empty;
        
        // Izdavač tokena
        public string Issuer { get; set; } = string.Empty;
        
        // Publika za koju je token namenjen
        public string Audience { get; set; } = string.Empty;
        
        // Vreme trajanja tokena u minutima
        public int ExpiresInMinutes { get; set; }
    }
}
