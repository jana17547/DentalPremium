namespace DentalPremiumBack.DTOs
{
    public class UpdateToothImageDto
    {
        public string Part { get; set; }        // "crown" ili "root"
        public string Base64Image { get; set; } // cela data:image/... stringa
    }
}
