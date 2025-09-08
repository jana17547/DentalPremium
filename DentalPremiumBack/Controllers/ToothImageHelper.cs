using System.IO;

namespace DentalPremiumBack.Helpers
{
    public static class ToothImageHelper
    {
        public static void CopyDefaultToothImages(int patientId, string webRootPath)
        {
            var templateFolder = Path.Combine(webRootPath, "templates");
            var targetFolder = Path.Combine(webRootPath, "teeth", patientId.ToString());

            if (!Directory.Exists(targetFolder))
                Directory.CreateDirectory(targetFolder);

            var defaultTeeth = new[]
            {
                11,12,13,14,15,16,17,18,
                21,22,23,24,25,26,27,28,
                31,32,33,34,35,36,37,38,
                41,42,43,44,45,46,47,48
            };

            foreach (var num in defaultTeeth)
            {
                var crownFile = $"{num}_crown.png";
                var rootFile  = $"{num}_root.png";

                var crownSrc = Path.Combine(templateFolder, crownFile);
                var rootSrc  = Path.Combine(templateFolder, rootFile);

                var crownDst = Path.Combine(targetFolder, crownFile);
                var rootDst  = Path.Combine(targetFolder, rootFile);

                if (File.Exists(crownSrc)) File.Copy(crownSrc, crownDst, overwrite: true);
                if (File.Exists(rootSrc))  File.Copy(rootSrc, rootDst, overwrite: true);
            }
        }
    }
}
