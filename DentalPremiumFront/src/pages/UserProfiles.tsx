import { useState, useEffect } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import PageMeta from "../components/common/PageMeta";

// Interfejs koji opisuje podatke iz JWT tokena
interface JwtPayload {
  email: string;
  firstName: string;
  lastName: string;
  specialization?: string;
  licenseNumber?: string;
}

export default function UserProfiles() {
  // Stanje korisnika, lozinki i poruke o rezultatu promene lozinke
  const [user, setUser] = useState<JwtPayload | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");

  // Primera radi koristimo lokalni state isDarkMode – u praksi je dark mod obično postavljen globalno u tailwind (npr. klase "dark:" zavise od html klase "dark")
  const [isDarkMode] = useState<boolean>(false);

  // Dekodiramo token iz localStorage kada se komponenta montira
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = jwtDecode<JwtPayload>(token);
        setUser(decoded);
      } catch (error) {
        console.error("Greška pri dekodiranju tokena:", error);
      }
    }
  }, []);

  // Funkcija za promenu lozinke
  const handleChangePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");

    if (newPassword !== confirmPassword) {
      setMessage("Nova lozinka i potvrda nisu iste.");
      return;
    }
    // Preuzimamo token iz localStorage
    const token = localStorage.getItem("token");

    try {
      // API poziv – prilagodite URL i payload prema vašem backend-u
      await axios.post(
        "/api/auth/changePassword",
        {
          currentPassword,
          newPassword,
          confirmPassword,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : "",
          },
        }
      );
      setMessage("Lozinka uspešno izmenjena.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error("Greška pri promeni lozinke:", error);
      setMessage("Došlo je do greške prilikom promene lozinke.");
    }
  };

  return (
    <>
      <PageMeta
        title="Profile Dashboard"
        description="Manage your profile and update your password."
      />

      <div
        className={`min-h-screen p-8 ${
          isDarkMode
            ? "bg-gray-900"
            : "bg-gradient-to-br from-blue-50 to-indigo-50"
        }`}
      >
        <div className="max-w-6xl mx-auto">
          {/* Profile Header */}
          <div className="flex flex-col items-center mb-8 space-y-4 animate-fade-in">
            <div className="relative">
              <div className="w-32 h-32 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-xl">
                {/* Koristimo ikonicu umesto slike */}
                <span className="text-5xl font-bold">
                  {user?.firstName
                    ? user.firstName.charAt(0).toUpperCase()
                    : "U"}
                </span>
              </div>
              <div className="absolute bottom-0 right-0 p-2 bg-white rounded-full shadow-md">
                {/* Primer male ikone – možete dodati ili ukloniti */}
                {/* <FiShield className="w-6 h-6 text-green-500" /> */}
              </div>
            </div>
            <h1 className="text-4xl font-bold ">
              {user ? `${user.firstName} ${user.lastName}` : "Korisnik"}
            </h1>
            {user?.specialization && (
              <p className="px-4 py-2 text-sm font-semibold text-indigo-600 bg-indigo-100 rounded-full">
                {user.specialization}
              </p>
            )}
          </div>

          {/* Profile Sections Grid */}
          <div className="grid gap-8 md:grid-cols-2">
            {/* Kartica za prikaz postojećih podataka */}
            <div className="rounded-3xl border border-gray-200 bg-white p-8 dark:border-gray-700 dark:bg-gray-800 shadow-2xl transform transition-all hover:scale-105">
              <h2 className="mb-6 text-2xl font-bold text-gray-800 dark:text-white">
                Moji podaci
              </h2>
              <div className="space-y-4">
                <InfoRow
                  label="Ime i prezime"
                  value={`${user?.firstName || "-"} ${user?.lastName || "-"}`}
                />
                <InfoRow label="Email" value={user?.email || "-"} />
                <InfoRow label="Licenca" value={user?.licenseNumber || "N/A"} />
                <InfoRow
                  label="Specijalizacija"
                  value={user?.specialization || "Opšta praksa"}
                />
              </div>
            </div>

            {/* Kartica za promenu lozinke */}
            <div className="rounded-3xl border border-gray-200 bg-white p-8 dark:border-gray-700 dark:bg-gray-800 shadow-2xl transform transition-all hover:scale-105">
              <h2 className="mb-6 text-2xl font-bold text-gray-800 dark:text-white">
                Promena lozinke
              </h2>
              <form onSubmit={handleChangePassword} className="space-y-6">
                <PasswordInput
                  icon={null}
                  label="Trenutna lozinka"
                  value={currentPassword}
                  onChange={setCurrentPassword}
                />
                <PasswordInput
                  icon={null}
                  label="Nova lozinka"
                  value={newPassword}
                  onChange={setNewPassword}
                />
                <PasswordInput
                  icon={null}
                  label="Potvrdi novu lozinku"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                />
                {message && (
                  <div
                    className={`p-4 rounded-lg ${
                      message.toLowerCase().includes("greške") ||
                      message.toLowerCase().includes("došlo")
                        ? "bg-red-100 text-red-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {message}
                  </div>
                )}
                <button
                  type="submit"
                  className="w-full px-6 py-3 font-semibold text-white bg-gradient-to-r from-green-500 to-teal-600 rounded-lg hover:shadow-lg hover:from-green-600 hover:to-teal-700 transition-all focus:outline-none focus:ring"
                >
                  Ažuriraj lozinku
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// Helper komponenta za prikaz reda sa informacijama
const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center p-4 bg-gray-50 rounded-xl dark:bg-gray-700">
    <span className="w-1/3 text-sm font-medium text-gray-500 dark:text-gray-400">
      {label}:
    </span>
    <span className="w-2/3 text-base font-semibold text-gray-700 dark:text-white">
      {value}
    </span>
  </div>
);

// Helper komponenta za lozinkovni input
const PasswordInput = ({
  icon,
  label,
  value,
  onChange,
}: {
  icon: React.ReactNode | null;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) => (
  <div className="relative">
    {/* Ako imate ikonicu, možete je prikazati; ovde je ostavljeno kao opcija */}
    {icon && (
      <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
        {icon}
      </div>
    )}
    <input
      type="password"
      placeholder={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full ${
        icon ? "pl-12" : "pl-4"
      } pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all dark:bg-gray-800 dark:border-gray-700`}
      required
    />
  </div>
);
