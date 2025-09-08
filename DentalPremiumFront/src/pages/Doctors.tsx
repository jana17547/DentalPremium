import React, { useEffect, useState, useCallback } from "react";
import {
  PencilIcon,
  TrashIcon,
  PlusIcon,
  UserCircleIcon,
  EnvelopeIcon,
  PhoneIcon,
  ClockIcon,
  LockClosedIcon,
  LockOpenIcon,
  NoSymbolIcon,
  CheckCircleIcon,
  UserPlusIcon,
} from "@heroicons/react/24/outline";
import { Modal } from "../components/ui/modal"; // Pretpostavljamo da imate ovu komponentu
import PageMeta from "../components/common/PageMeta"; // Pretpostavljamo da imate ovu komponentu
import {
  getDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
} from "../api/doctorsService"; // Pretpostavljamo da API funkcije postoje

interface Doctor {
  doctorId: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  specialization: string;
  username: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  experience?: number;
  schedule?: { day: string; hours: string[] }[];
  photo?: string;
  // Lozinku ne čuvamo u state-u nakon inicijalnog učitavanja iz bezbednosnih razloga
  // password?: string; // Ne treba nam u prikazu liste
}

// Tip za podatke u formi, uključujući potencijalnu lozinku
type DoctorFormData = Partial<Omit<Doctor, "isActive" | "doctorId">> & {
  password?: string;
  isActive?: boolean;
};

const AdminDoctorsPage: React.FC = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [formData, setFormData] = useState<DoctorFormData>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const resetMessages = () => {
    setError("");
    setSuccessMessage("");
  };

  const fetchDoctors = useCallback(() => {
    setIsLoading(true);
    resetMessages();
    getDoctors()
      .then((response) => {
        const fetchedDoctors = response.data.map((doc: any) => ({
          doctorId: doc.doctorId,
          firstName: doc.firstName || "",
          lastName: doc.lastName || "",
          email: doc.email || "",
          phone: doc.phone || "",
          specialization: doc.specialization || "Stomatolog",
          username: doc.username || doc.email || `user${doc.doctorId}`, // Fallback za username
          isActive: doc.isActive === undefined ? true : doc.isActive, // Default true ako nema
          experience: doc.experience ?? 5,
          schedule: doc.schedule ?? [
            { day: "Pon-Pet", hours: ["09:00-17:00"] },
          ],
          photo: doc.photo || "",
          createdAt: doc.createdAt,
          updatedAt: doc.updatedAt,
        }));
        setDoctors(fetchedDoctors);
      })
      .catch((err) => {
        console.error("Error fetching doctors:", err);
        setError("Došlo je do greške prilikom učitavanja korisnika.");
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const filteredDoctors = doctors.filter((doctor) => {
    const fullName = `${doctor.firstName} ${doctor.lastName}`.toLowerCase();
    const spec = (doctor.specialization || "").toLowerCase();
    const email = (doctor.email || "").toLowerCase();
    const username = (doctor.username || "").toLowerCase();
    const query = searchQuery.toLowerCase();

    return (
      fullName.includes(query) ||
      spec.includes(query) ||
      email.includes(query) ||
      username.includes(query)
    );
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;

    if (type === "checkbox") {
      const { checked } = e.target as HTMLInputElement;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const openAddModal = () => {
    resetMessages();
    setSelectedDoctor(null);
    setFormData({ isActive: true }); // Default vrednosti za novog korisnika
    setIsModalOpen(true);
  };

  const openEditModal = (doctor: Doctor) => {
    resetMessages();
    setSelectedDoctor(doctor);
    // Ne popunjavamo polje za lozinku prilikom otvaranja izmene
    const { ...doctorDataWithoutPassword } = doctor;
    setFormData({ ...doctorDataWithoutPassword, password: "" }); // Resetujemo polje za lozinku u formi
    setIsModalOpen(true);
  };

  const openDeleteModal = (doctor: Doctor) => {
    resetMessages();
    setSelectedDoctor(doctor);
    setIsDeleteModalOpen(true);
  };

  const handleSaveDoctor = () => {
    resetMessages();
    setIsLoading(true);

    const dataToSend: any = { ...formData };

    // Šaljemo lozinku samo ako je uneta nova vrednost
    if (!formData.password) {
      delete dataToSend.password;
    }

    if (selectedDoctor) {
      // Ažuriranje postojećeg
      updateDoctor(selectedDoctor.doctorId, dataToSend)
        .then(() => {
          setSuccessMessage("Korisnik uspešno ažuriran.");
          setIsModalOpen(false);
          fetchDoctors(); // Ponovo učitaj listu
        })
        .catch((err) => {
          console.error("Error updating doctor:", err);
          setError(
            err.response?.data?.message ||
              "Došlo je do greške prilikom ažuriranja korisnika."
          );
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      // Kreiranje novog
      if (!formData.password) {
        setError("Lozinka je obavezna prilikom kreiranja novog korisnika.");
        setIsLoading(false);
        return;
      }
      createDoctor(dataToSend)
        .then(() => {
          setSuccessMessage("Korisnik uspešno kreiran.");
          setIsModalOpen(false);
          fetchDoctors(); // Ponovo učitaj listu
        })
        .catch((err) => {
          console.error("Error creating doctor:", err);
          setError(
            err.response?.data?.message ||
              "Došlo je do greške prilikom kreiranja korisnika."
          );
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  };

  const handleDeleteDoctor = () => {
    if (!selectedDoctor) return;

    resetMessages();
    setIsLoading(true);
    deleteDoctor(selectedDoctor.doctorId)
      .then(() => {
        setSuccessMessage("Korisnik uspešno obrisan.");
        setIsDeleteModalOpen(false);
        fetchDoctors(); // Ponovo učitaj listu
      })
      .catch((err) => {
        console.error("Error deleting doctor:", err);
        setError(
          err.response?.data?.message ||
            "Došlo je do greške prilikom brisanja korisnika."
        );
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handleToggleStatus = (doctor: Doctor) => {
    resetMessages();
    setIsLoading(true);
    const updatedStatus = !doctor.isActive;
    updateDoctor(doctor.doctorId, { isActive: updatedStatus })
      .then(() => {
        setSuccessMessage(
          `Status korisnika ${doctor.firstName} ${doctor.lastName} uspešno promenjen.`
        );
        fetchDoctors(); // Ponovo učitaj za osvežen prikaz
      })
      .catch((err) => {
        console.error("Error updating doctor status:", err);
        setError(
          err.response?.data?.message ||
            "Došlo je do greške prilikom promene statusa korisnika."
        );
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <div className="container mx-auto p-4 lg:p-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <PageMeta
        title="Administracija Korisnika | Premium Dental"
        description="Upravljanje korisničkim nalozima stomatologa"
      />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
          Administracija Korisnika
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Pregled, dodavanje, izmena i upravljanje nalozima stomatologa.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6 items-center">
        <div className="relative flex-grow w-full md:w-auto">
          <input
            type="text"
            placeholder="Pretraži po imenu, prezimenu, emailu, korisničkom..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <UserCircleIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" />
        </div>
        <button
          onClick={openAddModal}
          disabled={isLoading}
          className="flex items-center justify-center gap-2 w-full md:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all disabled:opacity-50"
        >
          <UserPlusIcon className="w-5 h-5" />
          Dodaj Novog Korisnika
        </button>
      </div>

      {isLoading && (
        <p className="text-blue-600 dark:text-blue-400 mb-4">Učitavanje...</p>
      )}
      {error && (
        <p className="text-red-600 dark:text-red-400 mb-4 p-3 bg-red-100 dark:bg-red-900 rounded-lg">
          {error}
        </p>
      )}
      {successMessage && (
        <p className="text-green-700 dark:text-green-300 mb-4 p-3 bg-green-100 dark:bg-green-900 rounded-lg">
          {successMessage}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredDoctors.map((doctor) => (
          <div
            key={doctor.doctorId}
            className={`bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden border-l-4 ${
              doctor.isActive ? "border-green-500" : "border-red-500"
            }`}
          >
            <div className="p-5">
              <div className="flex items-center gap-4 mb-4">
                <div className="relative w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden flex items-center justify-center ring-2 ring-offset-2 dark:ring-offset-gray-800 ${doctor.isActive ? 'ring-green-500' : 'ring-red-500' }">
                  {doctor.photo ? (
                    <img
                      src={doctor.photo}
                      alt={`${doctor.firstName} ${doctor.lastName}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserCircleIcon className="w-12 h-12 text-gray-400 dark:text-gray-500" />
                  )}
                  <span
                    className={`absolute bottom-0 right-0 block h-4 w-4 rounded-full border-2 border-white dark:border-gray-800 ${
                      doctor.isActive ? "bg-green-500" : "bg-red-500"
                    }`}
                  ></span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                    {doctor.firstName} {doctor.lastName}
                  </h3>
                  <p className="text-sm text-blue-600 dark:text-blue-400 truncate">
                    {doctor.specialization}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    @{doctor.username}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 text-sm mb-4">
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <EnvelopeIcon className="w-4 h-4 flex-shrink-0" />
                  <a
                    href={`mailto:${doctor.email}`}
                    className="hover:underline truncate"
                    title={doctor.email}
                  >
                    {doctor.email}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <PhoneIcon className="w-4 h-4 flex-shrink-0" />
                  <a
                    href={`tel:${doctor.phone}`}
                    className="hover:underline truncate"
                    title={doctor.phone}
                  >
                    {doctor.phone || "N/A"}
                  </a>
                </div>
                <div
                  className={`flex items-center gap-2 text-sm ${
                    doctor.isActive
                      ? "text-green-600 dark:text-green-400"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {doctor.isActive ? (
                    <CheckCircleIcon className="w-4 h-4" />
                  ) : (
                    <NoSymbolIcon className="w-4 h-4" />
                  )}
                  <span>{doctor.isActive ? "Aktivan" : "Blokiran"}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => openEditModal(doctor)}
                  disabled={isLoading}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-md text-blue-600 dark:text-blue-400 disabled:opacity-50"
                >
                  <PencilIcon className="w-3.5 h-3.5" />
                  Izmeni
                </button>
                <button
                  onClick={() => handleToggleStatus(doctor)}
                  disabled={isLoading}
                  className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md disabled:opacity-50 ${
                    doctor.isActive
                      ? "bg-yellow-100 hover:bg-yellow-200 dark:bg-yellow-700 dark:hover:bg-yellow-600 text-yellow-700 dark:text-yellow-300"
                      : "bg-green-100 hover:bg-green-200 dark:bg-green-700 dark:hover:bg-green-600 text-green-700 dark:text-green-300"
                  }`}
                >
                  {doctor.isActive ? (
                    <NoSymbolIcon className="w-3.5 h-3.5" />
                  ) : (
                    <CheckCircleIcon className="w-3.5 h-3.5" />
                  )}
                  {doctor.isActive ? "Blokiraj" : "Aktiviraj"}
                </button>
                <button
                  onClick={() => openDeleteModal(doctor)}
                  disabled={isLoading}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-md text-red-600 dark:text-red-400 disabled:opacity-50"
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                  Obriši
                </button>
              </div>
            </div>
          </div>
        ))}
        {filteredDoctors.length === 0 && !isLoading && (
          <p className="text-gray-500 dark:text-gray-400 col-span-full text-center py-10">
            Nema korisnika koji odgovaraju pretrazi.
          </p>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        className="max-w-2xl w-full"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSaveDoctor();
          }}
          className="p-6 space-y-6 bg-white dark:bg-gray-800 rounded-lg"
        >
          <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">
            {selectedDoctor
              ? "Izmeni Podatke Korisnika"
              : "Dodaj Novog Korisnika"}
          </h3>

          {error && (
            <p className="text-red-600 dark:text-red-400 p-3 bg-red-100 dark:bg-red-900 rounded-lg">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Polja za osnovne podatke */}
            <div>
              <label
                htmlFor="firstName"
                className="block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Ime <span className="text-red-500">*</span>
              </label>
              <input
                id="firstName"
                name="firstName"
                value={formData.firstName || ""}
                onChange={handleInputChange}
                className="w-full p-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-blue-500 focus:border-blue-500"
                placeholder="Npr. Petar"
                required
              />
            </div>

            <div>
              <label
                htmlFor="lastName"
                className="block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Prezime <span className="text-red-500">*</span>
              </label>
              <input
                id="lastName"
                name="lastName"
                value={formData.lastName || ""}
                onChange={handleInputChange}
                className="w-full p-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-blue-500 focus:border-blue-500"
                placeholder="Npr. Petrović"
                required
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email || ""}
                onChange={handleInputChange}
                className="w-full p-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-blue-500 focus:border-blue-500"
                placeholder="korisnik@primer.com"
                required
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Telefon
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone || ""}
                onChange={handleInputChange}
                className="w-full p-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-blue-500 focus:border-blue-500"
                placeholder="Npr. 06XXXXXXXX"
              />
            </div>

            <div>
              <label
                htmlFor="specialization"
                className="block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Specijalizacija
              </label>
              <input
                id="specialization"
                name="specialization"
                value={formData.specialization || ""}
                onChange={handleInputChange}
                className="w-full p-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-blue-500 focus:border-blue-500"
                placeholder="Npr. Opšti stomatolog"
              />
            </div>

            <div>
              <label
                htmlFor="experience"
                className="block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Godine iskustva
              </label>
              <input
                type="number"
                id="experience"
                name="experience"
                min="0"
                value={formData.experience || 0}
                onChange={handleInputChange}
                className="w-full p-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="photo"
                className="block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                URL Fotografije Profila
              </label>
              <input
                type="url"
                id="photo"
                name="photo"
                value={formData.photo || ""}
                onChange={handleInputChange}
                className="w-full p-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-blue-500 focus:border-blue-500"
                placeholder="https://primer.com/slika.jpg"
              />
            </div>

            {/* Polja za kredencijale i status */}
            <hr className="md:col-span-2 my-2 border-gray-200 dark:border-gray-700" />

            <div>
              <label
                htmlFor="username"
                className="block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Korisničko ime <span className="text-red-500">*</span>
              </label>
              <input
                id="username"
                name="username"
                value={formData.username || ""}
                onChange={handleInputChange}
                className="w-full p-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-blue-500 focus:border-blue-500"
                placeholder="korisnicko_ime"
                required
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Lozinka{" "}
                {selectedDoctor ? (
                  "(ostavite prazno ako ne menjate)"
                ) : (
                  <span className="text-red-500">*</span>
                )}
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password || ""}
                onChange={handleInputChange}
                className="w-full p-2.5 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-blue-500 focus:border-blue-500"
                placeholder="********"
                required={!selectedDoctor}
                autoComplete="new-password"
              />
            </div>

            <div className="md:col-span-2 flex items-center gap-3 mt-2">
              <input
                type="checkbox"
                id="isActive"
                name="isActive"
                checked={
                  formData.isActive === undefined ? true : formData.isActive
                } // Default to true if undefined
                onChange={handleInputChange}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              />
              <label
                htmlFor="isActive"
                className="text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Korisnik je aktivan
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              disabled={isLoading}
              className="px-5 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg disabled:opacity-50"
            >
              Otkaži
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50"
            >
              {isLoading
                ? "Čuvanje..."
                : selectedDoctor
                ? "Sačuvaj Izmene"
                : "Dodaj Korisnika"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        className="max-w-md w-full"
      >
        <div className="p-6 text-center bg-white dark:bg-gray-800 rounded-lg">
          <TrashIcon className="w-12 h-12 mx-auto text-red-500 mb-4" />
          <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
            Potvrda Brisanja Korisnika
          </h3>
          <p className="mb-6 text-sm text-gray-600 dark:text-gray-400">
            Da li ste sigurni da želite trajno da obrišete korisnika{" "}
            <span className="font-medium">
              {selectedDoctor?.firstName} {selectedDoctor?.lastName}
            </span>
            ? Ova akcija se ne može opozvati.
          </p>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              disabled={isLoading}
              className="px-6 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg disabled:opacity-50"
            >
              Otkaži
            </button>
            <button
              onClick={handleDeleteDoctor}
              disabled={isLoading}
              className="px-6 py-2 text-sm font-medium bg-red-600 hover:bg-red-700 text-white rounded-lg disabled:opacity-50"
            >
              {isLoading ? "Brisanje..." : "Obriši"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminDoctorsPage;
