import React, { useState, useEffect, ChangeEvent, FormEvent, FC } from "react";
import { useNavigate } from "react-router-dom";
import {
  MagnifyingGlassIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  ChevronUpDownIcon,
  DocumentTextIcon,
  UserCircleIcon,
  XMarkIcon,
  IdentificationIcon,
  CalendarIcon,
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
} from "@heroicons/react/24/outline";
import {
  getPatients,
  createPatient,
  updatePatientWithHistory,
  deletePatient,
} from "../api/patientsService";
import { PatientDto } from "../models/PatientDto";
import { PatientCreateDto } from "../models/PatientCreateDto";

// Definisati novi tip koji proširuje PatientCreateDto za potrebe istorije (ako je potreban)
interface PatientWithHistoryDto extends PatientCreateDto {
  patientId: number;
  createdAt: string;
  updatedAt: string;
  treatmentHistory?: {
    patientId: number;
    appointmentId: number;
    doctorId: number;
    treatmentDate: string;
    procedure: string;
    notes: string;
  };
}

const Patients: FC = () => {
  const navigate = useNavigate();

  // Stanja za listu pacijenata, pretragu, sortiranje, modal, selektovanog pacijenta i poruke
  const [patients, setPatients] = useState<PatientDto[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState<{
    key: keyof PatientDto;
    direction: "asc" | "desc";
  } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientDto | null>(
    null
  );
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Stanje forme – inicijalno su sva polja prazna
  const [formData, setFormData] = useState<
    PatientCreateDto & { notes: string }
  >({
    cardNumber: "",
    firstName: "",
    lastName: "",
    jmbg: "",
    dateOfBirth: "",
    email: "",
    phone: "",
    address: "",
    medicalHistory: "",
    notes: "",
  });

  // Dohvatanje pacijenata preko API-ja
  const fetchPatients = () => {
    getPatients()
      .then((response) => {
        setPatients(response.data);
        setError("");
      })
      .catch((err) => {
        console.error("Error fetching patients:", err);
        setError("Došlo je do greške prilikom učitavanja podataka");
      });
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  // Sortiranje pacijenata – kopija liste i sortiranje prema sortConfig
  const sortedPatients = [...patients].sort((a, b) => {
    if (!sortConfig) return 0;
    if (a[sortConfig.key]! < b[sortConfig.key]!)
      return sortConfig.direction === "asc" ? -1 : 1;
    if (a[sortConfig.key]! > b[sortConfig.key]!)
      return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });

  // Filtriranje pacijenata prema pretraživačkom upitu
  const filteredPatients = sortedPatients.filter((patient) =>
    Object.values(patient).some((value) =>
      (value?.toString() || "")
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    )
  );

  const requestSort = (key: keyof PatientDto) => {
    let direction: "asc" | "desc" = "asc";
    if (
      sortConfig &&
      sortConfig.key === key &&
      sortConfig.direction === "asc"
    ) {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  // Resetovanje forme
  const resetForm = () => {
    setFormData({
      cardNumber: "",
      firstName: "",
      lastName: "",
      jmbg: "",
      dateOfBirth: "",
      email: "",
      phone: "",
      address: "",
      medicalHistory: "",
      notes: "",
    });
  };

  // Otvaranje modala za dodavanje novog pacijenta
  const handleNewPatient = () => {
    setSelectedPatient(null);
    resetForm();
    setIsModalOpen(true);
    setSuccessMessage("");
    setError("");
  };

  // Učitavanje podataka za izmenu pacijenta
  const handleEditPatient = (patient: PatientDto) => {
    type PatientWithNotes = PatientDto & { notes?: string };
    setSelectedPatient(patient);
    setFormData({
      cardNumber: patient.cardNumber || "",
      firstName: patient.firstName || "",
      lastName: patient.lastName || "",
      jmbg: patient.jmbg || "",
      dateOfBirth: patient.dateOfBirth || "",
      email: patient.email || "",
      phone: patient.phone || "",
      address: patient.address || "",
      medicalHistory: patient.medicalHistory || "",
      notes: (patient as PatientWithNotes).notes || "",
    });
    setIsModalOpen(true);
    setSuccessMessage("");
    setError("");
  };

  // Brisanje pacijenta
  const handleDeletePatient = (id: number) => {
    if (!window.confirm("Da li ste sigurni da želite da obrišete pacijenta?"))
      return;
    deletePatient(id)
      .then(() => {
        fetchPatients();
        setSuccessMessage("Uspešno ste obrisali pacijenta.");
      })
      .catch((err) => {
        console.error("Error deleting patient:", err);
        setError("Došlo je do greške prilikom brisanja pacijenta");
      });
  };

  // Promena vrednosti input polja u formi
  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Slanje forme – kreiranje ili izmena pacijenta
  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    const patientData: PatientWithHistoryDto = {
      patientId: selectedPatient ? selectedPatient.patientId : 0,
      cardNumber: formData.cardNumber,
      firstName: formData.firstName,
      lastName: formData.lastName,
      jmbg: formData.jmbg,
      dateOfBirth: formData.dateOfBirth
        ? new Date(formData.dateOfBirth).toISOString()
        : undefined, // Vraća undefined ako nema datuma
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      medicalHistory: formData.medicalHistory,
      createdAt: selectedPatient
        ? selectedPatient.createdAt
        : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      treatmentHistory: formData.notes
        ? {
            patientId: selectedPatient ? selectedPatient.patientId : 0,
            appointmentId: 0,
            doctorId: 0,
            treatmentDate: new Date().toISOString(),
            procedure: formData.notes,
            notes: formData.notes,
          }
        : undefined,
    };

    if (selectedPatient) {
      updatePatientWithHistory(selectedPatient.patientId, patientData)
        .then(() => {
          fetchPatients();
          setIsModalOpen(false);
          setSelectedPatient(null);
          resetForm();
          setSuccessMessage("Uspešno ste izmenili pacijenta.");
        })
        .catch((err) => {
          console.error("Error updating patient:", err);
          setError("Došlo je do greške prilikom ažuriranja pacijenta");
        });
    } else {
      createPatient(patientData)
        .then(() => {
          fetchPatients();
          setIsModalOpen(false);
          resetForm();
          setSuccessMessage("Uspešno ste dodali pacijenta.");
        })
        .catch((err) => {
          console.error("Error creating patient:", err);
          setError("Došlo je do greške prilikom dodavanja pacijenta");
        });
    }
  };

  // Definišemo zaglavlja tabele
  const tableHeaders = [
    { key: "cardNumber", label: "Br. Kartona" },
    { key: "firstName", label: "Ime i Prezime" },
    { key: "jmbg", label: "JMBG" },
    { key: "dateOfBirth", label: "Datum Rođenja" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Telefon" },
    { key: "actions", label: "Akcije" },
  ];

  // Dugmadi akcija za svaki red
  const actionButtons = (patient: PatientDto) => (
    <div className="flex gap-2">
      <Tooltip content="Profil pacijenta">
        <button
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/patients/${patient.patientId}`);
          }}
          className="p-2 hover:bg-indigo-50 dark:hover:bg-indigo-900 rounded-lg text-indigo-600 dark:text-indigo-300 transition-colors"
        >
          <UserCircleIcon className="w-5 h-5" />
        </button>
      </Tooltip>
      <Tooltip content="Istorija pregleda">
        <button
          onClick={(e) => {
            e.stopPropagation();
            // Ovde možete dodati logiku za prikaz istorije
          }}
          className="p-2 hover:bg-green-50 dark:hover:bg-green-900 rounded-lg text-green-600 dark:text-green-300 transition-colors"
        >
          <DocumentTextIcon className="w-5 h-5" />
        </button>
      </Tooltip>
      <Tooltip content="Izmeni">
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleEditPatient(patient);
          }}
          className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900 rounded-lg text-blue-600 dark:text-blue-300 transition-colors"
        >
          <PencilIcon className="w-5 h-5" />
        </button>
      </Tooltip>
      <Tooltip content="Obriši">
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDeletePatient(patient.patientId);
          }}
          className="p-2 hover:bg-red-50 dark:hover:bg-red-900 rounded-lg text-red-600 dark:text-red-300 transition-colors"
        >
          <TrashIcon className="w-5 h-5" />
        </button>
      </Tooltip>
    </div>
  );

  return (
    <div className="container mx-auto p-4 lg:p-6">
      {/* Header */}
      <header className="mb-8 text-center bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-8 rounded-2xl shadow-2xl transform transition-all hover:shadow-3xl">
        <h1 className="text-4xl font-bold mb-2 animate-fade-in-down">
          Upravljanje Pacijentima
        </h1>
        <p className="text-lg opacity-90 font-light">
          Sve informacije o pacijentima na jednom mestu
        </p>
      </header>

      {/* Poruke o statusu */}
      <div className="space-y-4 mb-6">
        {error && (
          <div className="p-4 bg-red-100 border border-red-200 text-red-700 rounded-xl flex items-center gap-3">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            {error}
          </div>
        )}
        {successMessage && (
          <div className="p-4 bg-green-100 border border-green-200 text-green-700 rounded-xl flex items-center gap-3">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            {successMessage}
          </div>
        )}
      </div>

      {/* Kontrole pretrage i dugme za novog pacijenta */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4 items-stretch">
        <div className="relative flex-1 group">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
          <div className="relative h-full">
            <input
              type="text"
              placeholder="Pretraži pacijente..."
              value={searchQuery}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setSearchQuery(e.target.value)
              }
              className="w-full h-full pl-14 pr-6 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100 transition-all"
            />
            <MagnifyingGlassIcon className="w-6 h-6 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-300" />
          </div>
        </div>

        <button
          onClick={handleNewPatient}
          className="flex items-center justify-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
        >
          <PlusIcon className="w-6 h-6" />
          Novi Pacijent
        </button>
      </div>

      {/* Tabela pacijenata */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-x-auto border border-gray-100 dark:border-gray-700">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-gray-900 dark:to-gray-900">
            <tr>
              {tableHeaders.map((header) => (
                <th
                  key={header.key}
                  className="px-6 py-5 text-left text-sm font-semibold text-indigo-600 dark:text-indigo-300 cursor-pointer hover:bg-indigo-50 dark:hover:bg-gray-700 transition-colors"
                  onClick={() =>
                    header.key !== "actions" &&
                    requestSort(header.key as keyof PatientDto)
                  }
                >
                  <div className="flex items-center gap-2">
                    {header.label}
                    {header.key !== "actions" && (
                      <ChevronUpDownIcon className="w-4 h-4 opacity-70" />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredPatients.map((patient) => (
              <tr
                key={patient.patientId}
                className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group cursor-pointer"
              >
                <td className="px-6 py-4 font-medium">
                  <span className="inline-block px-3 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 rounded-full text-sm">
                    {patient.cardNumber}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-300 font-medium text-lg shadow-inner">
                        {patient.firstName.charAt(0)}
                        {patient.lastName.charAt(0)}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {patient.firstName} {patient.lastName}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 font-mono text-gray-600 dark:text-gray-300">
                  {patient.jmbg}
                </td>
                <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                  {patient.dateOfBirth &&
                    new Date(patient.dateOfBirth).toLocaleDateString()}
                </td>
                <td className="px-6 py-4">
                  <a
                    href={`mailto:${patient.email}`}
                    className="text-indigo-600 dark:text-indigo-300 hover:underline flex items-center gap-2"
                  >
                    <EnvelopeIcon className="w-5 h-5" />
                    {patient.email}
                  </a>
                </td>
                <td className="px-6 py-4">
                  <a
                    href={`tel:${patient.phone}`}
                    className="text-indigo-600 dark:text-indigo-300 hover:underline flex items-center gap-2"
                  >
                    <PhoneIcon className="w-5 h-5" />
                    {patient.phone}
                  </a>
                </td>
                <td className="px-6 py-4">{actionButtons(patient)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredPatients.length === 0 && (
          <div className="py-16 text-center">
            <div className="mb-4 text-indigo-600 dark:text-indigo-300">
              <MagnifyingGlassIcon className="w-16 h-16 mx-auto opacity-50" />
            </div>
            <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
              Nema pronađenih pacijenata
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Pokušajte da prilagodite parametre pretrage
            </p>
          </div>
        )}
      </div>

      {/* Modal za dodavanje/izmenu pacijenta */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
          <div className="relative w-full max-w-3xl overflow-y-auto rounded-2xl bg-white dark:bg-gray-800 shadow-2xl border border-gray-200 dark:border-gray-700 transform transition-all">
            <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {selectedPatient ? "Izmeni Pacijenta" : "Novi Pacijent"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <XMarkIcon className="w-6 h-6 text-gray-500 dark:text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleFormSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Leva kolona */}
                <div className="space-y-4">
                  <FormField
                    icon={<IdentificationIcon className="w-5 h-5" />}
                    label="Broj kartona"
                    required
                    name="cardNumber"
                    value={formData.cardNumber || ""}
                    onChange={handleInputChange}
                    placeholder="PD-001"
                  />
                  <FormField
                    icon={<UserCircleIcon className="w-5 h-5" />}
                    label="Ime"
                    required
                    name="firstName"
                    value={formData.firstName || ""}
                    onChange={handleInputChange}
                  />
                  <FormField
                    icon={<UserCircleIcon className="w-5 h-5" />}
                    label="Prezime"
                    required
                    name="lastName"
                    value={formData.lastName || ""}
                    onChange={handleInputChange}
                  />
                  <FormField
                    icon={<IdentificationIcon className="w-5 h-5" />}
                    label="JMBG"
                    name="jmbg"
                    value={formData.jmbg || ""}
                    onChange={handleInputChange}
                    placeholder="1234567890123"
                  />
                </div>

                {/* Desna kolona */}
                <div className="space-y-4">
                  <FormField
                    icon={<CalendarIcon className="w-5 h-5" />}
                    label="Datum rođenja"
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth || ""}
                    onChange={handleInputChange}
                  />
                  <FormField
                    icon={<EnvelopeIcon className="w-5 h-5" />}
                    label="Email"
                    type="email"
                    name="email"
                    value={formData.email || ""}
                    onChange={handleInputChange}
                  />
                  <FormField
                    icon={<PhoneIcon className="w-5 h-5" />}
                    label="Telefon"
                    type="tel"
                    name="phone"
                    value={formData.phone || ""}
                    onChange={handleInputChange}
                  />
                  <FormField
                    icon={<MapPinIcon className="w-5 h-5" />}
                    label="Adresa"
                    name="address"
                    value={formData.address || ""}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              {/* Tekstualne oblasti */}
              <div className="space-y-4">
                <TextAreaField
                  label="Medicinska istorija"
                  name="medicalHistory"
                  value={formData.medicalHistory || ""}
                  onChange={handleInputChange}
                  rows={3}
                />
                <TextAreaField
                  label="Dodatne napomene"
                  name="notes"
                  value={formData.notes || ""}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Unesite dodatne napomene..."
                />
              </div>

              {/* Dugmad */}
              <div className="flex justify-end gap-4 pt-6 border-t dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg font-medium transition-colors"
                >
                  Otkaži
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
                >
                  <PlusIcon className="w-5 h-5" />
                  Sačuvaj
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Pomoćne komponente

interface TooltipProps {
  content: string;
  children: React.ReactNode;
}
const Tooltip: FC<TooltipProps> = ({ content, children }) => (
  <div className="relative group">
    {children}
    <span className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2 py-1 text-xs bg-gray-900 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
      {content}
    </span>
  </div>
);

interface FormFieldProps {
  icon: React.ReactNode;
  label: string;
  type?: string;
  name: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  placeholder?: string;
}
const FormField: FC<FormFieldProps> = ({
  icon,
  label,
  type = "text",
  name,
  value,
  onChange,
  required = false,
  placeholder = "",
}) => (
  <div className="space-y-2">
    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
      {label}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
    <div className="relative">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500">
        {icon}
      </div>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-800 dark:text-gray-100 transition-all"
      />
    </div>
  </div>
);

interface TextAreaFieldProps {
  label: string;
  name: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  rows?: number;
  placeholder?: string;
}
const TextAreaField: FC<TextAreaFieldProps> = ({
  label,
  name,
  value,
  onChange,
  rows = 3,
  placeholder = "",
}) => (
  <div className="space-y-2">
    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
      {label}
    </label>
    <textarea
      name={name}
      value={value}
      onChange={onChange}
      rows={rows}
      placeholder={placeholder}
      className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-800 dark:text-gray-100 transition-all"
    />
  </div>
);

export default Patients;
