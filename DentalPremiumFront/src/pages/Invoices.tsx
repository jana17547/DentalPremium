import React, { useState, ChangeEvent } from "react";
import {
  PrinterIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  CurrencyDollarIcon,
  CheckBadgeIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";
import { Modal } from "../components/ui/modal";
import PageMeta from "../components/common/PageMeta";

// Dummy tipovi podataka
export type InvoiceService = {
  description: string;
  cost: number;
  quantity: number;
};

const calculateSubtotal = (services: InvoiceService[] = []): number =>
  services.reduce((sum, item) => sum + item.cost * item.quantity, 0);

const calculateTotal = (subtotal: number, taxRate: number): number =>
  subtotal + (subtotal * taxRate) / 100;

type Patient = {
  patientId: string;
  cardNumber: string;
  firstName: string;
  lastName: string;
};

export type Invoice = {
  id: string;
  patientId: string;
  date: Date;
  dueDate: Date;
  services: InvoiceService[];
  taxRate: number;
  paymentStatus: "paid" | "unpaid" | "partial";
  paymentMethod?: "cash" | "card" | "insurance";
  notes?: string;
  issueDate?: string;
  totalAmount?: number;
};

// Dummy podaci za pacijente
const dummyPatients: Patient[] = [
  { patientId: "1", cardNumber: "BK1", firstName: "Mirko", lastName: "Mikic" },
  { patientId: "2", cardNumber: "BK2", firstName: "Ana", lastName: "Anic" },
  { patientId: "3", cardNumber: "BK3", firstName: "Mila", lastName: "Milic" },
];

// Dummy podaci za fakture
const dummyInvoices: Invoice[] = [
  {
    id: "INV-001",
    patientId: "1",
    date: new Date("2025-03-24T10:00:00Z"),
    dueDate: new Date("2025-04-07T10:00:00Z"),
    services: [
      { description: "Stomatološki pregled", cost: 2000, quantity: 1 },
      { description: "Plomba - kompozit", cost: 3500, quantity: 2 },
    ],
    taxRate: 20,
    paymentStatus: "paid",
    paymentMethod: "card",
    notes: "Sve je u redu",
    issueDate: new Date("2025-03-24T10:00:00Z").toISOString(),
    totalAmount: 0, // Kalkulisaćemo kasnije
  },
  {
    id: "INV-002",
    patientId: "2",
    date: new Date("2025-03-25T12:00:00Z"),
    dueDate: new Date("2025-04-08T12:00:00Z"),
    services: [{ description: "Lečenje karijesa", cost: 4000, quantity: 1 }],
    taxRate: 20,
    paymentStatus: "unpaid",
    paymentMethod: "cash",
    notes: "Potrebno je izvršiti dodatnu kontrolu",
    issueDate: new Date("2025-03-25T12:00:00Z").toISOString(),
    totalAmount: 0,
  },
];

// Predefini dummy fakture – kalkulišemo totalAmount
const processDummyInvoices = (invoices: Invoice[]): Invoice[] =>
  invoices.map((inv) => ({
    ...inv,
    totalAmount: calculateTotal(calculateSubtotal(inv.services), inv.taxRate),
  }));

const Invoices: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>(
    processDummyInvoices(dummyInvoices)
  );
  const [patients] = useState<Patient[]>(dummyPatients);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [services, setServices] = useState<InvoiceService[]>([]);
  const [taxRate, setTaxRate] = useState(20);
  const [notes, setNotes] = useState("");
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  // Dummy funkcije za CRUD operacije – u stvarnoj aplikaciji bi se koristili API pozivi
  const handleNewInvoice = () => {
    setSelectedInvoice(null);
    setSelectedPatient(null);
    setServices([]);
    setTaxRate(20);
    setNotes("");
    setValidationErrors([]);
    setIsModalOpen(true);
  };

  const validateForm = (): boolean => {
    const errors: string[] = [];
    if (!selectedPatient) errors.push("Morate odabrati pacijenta");
    if (services.length === 0) errors.push("Morate dodati barem jednu uslugu");
    if (services.some((s) => !s.description.trim()))
      errors.push("Sve usluge moraju imati opis");
    if (services.some((s) => s.cost <= 0))
      errors.push("Cena usluge mora biti veća od 0");
    if (services.some((s) => s.quantity <= 0))
      errors.push("Količina mora biti veća od 0");
    if (taxRate < 0 || taxRate > 100)
      errors.push("PDV mora biti između 0 i 100");

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleSaveInvoice = () => {
    if (!validateForm() || !selectedPatient) return;

    const newInvoice: Invoice = {
      id: selectedInvoice
        ? selectedInvoice.id
        : `INV-${String(invoices.length + 1).padStart(3, "0")}`,
      patientId: selectedPatient.patientId,
      date: selectedInvoice ? selectedInvoice.date : new Date(),
      dueDate: selectedInvoice
        ? selectedInvoice.dueDate
        : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      services,
      taxRate,
      paymentStatus: selectedInvoice ? selectedInvoice.paymentStatus : "unpaid",
      paymentMethod: selectedInvoice
        ? selectedInvoice.paymentMethod
        : undefined,
      notes,
      issueDate: new Date().toISOString(),
      totalAmount: calculateTotal(calculateSubtotal(services), taxRate),
    };

    if (selectedInvoice) {
      // Izmena postojeće fakture
      setInvoices((prev) =>
        prev.map((inv) => (inv.id === selectedInvoice.id ? newInvoice : inv))
      );
      alert("Faktura uspešno ažurirana");
    } else {
      // Kreiranje nove fakture
      setInvoices((prev) => [...prev, newInvoice]);
      alert("Faktura uspešno kreirana");
    }
    setIsModalOpen(false);
    resetForm();
  };

  const handleDelete = () => {
    if (!selectedInvoice) return;
    setInvoices((prev) => prev.filter((inv) => inv.id !== selectedInvoice.id));
    alert("Faktura uspešno obrisana");
    setIsDeleteModalOpen(false);
  };

  const resetForm = () => {
    setSelectedInvoice(null);
    setSelectedPatient(null);
    setServices([]);
    setTaxRate(20);
    setNotes("");
    setValidationErrors([]);
  };

  const filteredInvoices = invoices.filter((invoice) => {
    const patient = patients.find((p) => p.patientId === invoice.patientId);
    const fullName = patient
      ? `${patient.firstName} ${patient.lastName}`.toLowerCase()
      : "";
    return fullName.includes(searchQuery.toLowerCase());
  });

  return (
    <div className="container mx-auto p-4 lg:p-6">
      <PageMeta
        title="Fakture | Premium Dental"
        description="Upravljanje fakturama i naplatom usluga"
      />

      {/* Header */}
      <header className="mb-8 bg-gradient-to-r from-blue-600 to-teal-500 rounded-2xl p-6 shadow-xl text-white">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
              <CheckBadgeIcon className="w-8 h-8" />
              Upravljanje Fakturama
            </h1>
            <div className="flex items-center gap-4 opacity-90">
              <div className="flex items-center gap-2">
                <CurrencyDollarIcon className="w-5 h-5" />
                <span>Ukupno: {invoices.length} faktura</span>
              </div>
            </div>
          </div>
          <button
            onClick={handleNewInvoice}
            className="mt-4 md:mt-0 flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-xl transition-all"
          >
            <PlusIcon className="w-5 h-5" />
            Nova Faktura
          </button>
        </div>
      </header>

      {/* Search */}
      <div className="mb-6">
        <div className="relative group">
          <input
            type="text"
            placeholder="🔍 Pretraži fakture po pacijentu..."
            value={searchQuery}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setSearchQuery(e.target.value)
            }
            className="w-full px-6 py-4 border-0 bg-white/90 backdrop-blur-sm shadow-lg rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-blue-100 to-teal-100 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-blue-50">
            <tr>
              {[
                "Broj Fakture",
                "Pacijent",
                "Datum",
                "Iznos",
                "Status",
                "Akcije",
              ].map((header, index) => (
                <th
                  key={index}
                  className="px-6 py-4 text-left text-sm font-semibold text-blue-800"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredInvoices.map((invoice) => {
              const patient = patients.find(
                (p) => p.patientId === invoice.patientId
              );
              const subtotal = calculateSubtotal(invoice.services);
              const total = calculateTotal(subtotal, invoice.taxRate);
              return (
                <tr
                  key={invoice.id}
                  className="hover:bg-blue-50/50 transition-colors"
                >
                  <td className="px-6 py-4 font-medium text-blue-600">
                    <span className="bg-blue-100 px-3 py-1 rounded-full text-sm">
                      {invoice.id}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-700">
                    {patient ? `${patient.firstName} ${patient.lastName}` : ""}
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {invoice.date.toLocaleDateString("sr-RS")}
                  </td>
                  <td className="px-6 py-4 font-semibold">
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-lg">
                      {total.toFixed(2)} RSD
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                        invoice.paymentStatus === "paid"
                          ? "bg-green-100 text-green-700"
                          : invoice.paymentStatus === "partial"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {invoice.paymentStatus === "paid" && (
                        <CheckBadgeIcon className="w-4 h-4" />
                      )}
                      {invoice.paymentStatus === "paid"
                        ? "Plaćeno"
                        : invoice.paymentStatus === "partial"
                        ? "Delimično"
                        : "Neplaćeno"}
                    </span>
                  </td>
                  <td className="px-6 py-4 flex gap-3">
                    <button
                      onClick={() => {
                        setSelectedInvoice(invoice);
                        const patientFromInvoice =
                          patients.find(
                            (p) => p.patientId === invoice.patientId
                          ) || null;
                        setSelectedPatient(patientFromInvoice);
                        setServices(invoice.services);
                        setTaxRate(invoice.taxRate);
                        setNotes(invoice.notes || "");
                        setIsModalOpen(true);
                      }}
                      className="p-2 hover:bg-blue-100 rounded-lg text-blue-600 transition-colors"
                    >
                      <PencilIcon className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedInvoice(invoice);
                        setIsDeleteModalOpen(true);
                      }}
                      className="p-2 hover:bg-red-100 rounded-lg text-red-600 transition-colors"
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                    <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-600 transition-colors">
                      <PrinterIcon className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Invoice Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        className="max-w-3xl"
      >
        <div className="p-8 bg-white rounded-2xl">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <CheckBadgeIcon className="w-8 h-8 text-blue-600" />
            {selectedInvoice ? "Izmeni Fakturu" : "Nova Faktura"}
          </h3>

          {validationErrors.length > 0 && (
            <div className="mb-6 p-4 bg-red-50 rounded-xl border border-red-100">
              {validationErrors.map((error, index) => (
                <p key={index} className="text-red-600 flex items-center gap-2">
                  <ExclamationCircleIcon className="w-5 h-5" />
                  {error}
                </p>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Patient Selection */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Pacijent*
              </label>
              <select
                value={selectedPatient ? selectedPatient.patientId : ""}
                onChange={(e: ChangeEvent<HTMLSelectElement>) => {
                  const patient = patients.find(
                    (p) => p.patientId === e.target.value
                  );
                  setSelectedPatient(patient || null);
                }}
                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Izaberite pacijenta</option>
                {patients.map((patient) => (
                  <option key={patient.patientId} value={patient.patientId}>
                    {patient.cardNumber} - {patient.firstName}{" "}
                    {patient.lastName}
                  </option>
                ))}
              </select>
            </div>

            {/* Invoice Date */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Datum Izdavanja*
              </label>
              <input
                type="date"
                value={
                  selectedInvoice
                    ? selectedInvoice.date.toISOString().split("T")[0]
                    : new Date().toISOString().split("T")[0]
                }
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  if (selectedInvoice) {
                    setSelectedInvoice({
                      ...selectedInvoice,
                      date: new Date(e.target.value),
                    });
                  }
                }}
                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            {/* Due Date */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Rok za plaćanje*
              </label>
              <input
                type="date"
                value={
                  selectedInvoice
                    ? selectedInvoice.dueDate.toISOString().split("T")[0]
                    : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
                        .toISOString()
                        .split("T")[0]
                }
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  if (selectedInvoice) {
                    setSelectedInvoice({
                      ...selectedInvoice,
                      dueDate: new Date(e.target.value),
                    });
                  }
                }}
                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            {/* Tax Rate */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                PDV (%)*
              </label>
              <input
                type="number"
                value={taxRate}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setTaxRate(Number(e.target.value))
                }
                min="0"
                max="100"
                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Services */}
            <div className="md:col-span-2">
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Usluge*
              </label>
              <div className="space-y-4">
                {services.map((service, index) => (
                  <div key={index} className="flex gap-4 items-center">
                    <input
                      placeholder="Opis usluge"
                      value={service.description}
                      onChange={(e: ChangeEvent<HTMLInputElement>) => {
                        const newServices = [...services];
                        newServices[index].description = e.target.value;
                        setServices(newServices);
                      }}
                      className="flex-1 p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <input
                      type="number"
                      placeholder="Cena"
                      value={service.cost}
                      onChange={(e: ChangeEvent<HTMLInputElement>) => {
                        const newServices = [...services];
                        newServices[index].cost = Number(e.target.value);
                        setServices(newServices);
                      }}
                      min="0"
                      step="0.01"
                      className="w-24 p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <input
                      type="number"
                      placeholder="Količina"
                      value={service.quantity}
                      onChange={(e: ChangeEvent<HTMLInputElement>) => {
                        const newServices = [...services];
                        newServices[index].quantity = Number(e.target.value);
                        setServices(newServices);
                      }}
                      min="1"
                      className="w-24 p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <button
                      onClick={() => {
                        const newServices = [...services];
                        newServices.splice(index, 1);
                        setServices(newServices);
                      }}
                      className="p-3 text-red-500 hover:text-red-700 transition-colors"
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={() =>
                    setServices([
                      ...services,
                      { description: "", cost: 0, quantity: 1 },
                    ])
                  }
                  className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
                >
                  <PlusIcon className="w-5 h-5" />
                  Dodaj Uslugu
                </button>
              </div>
            </div>

            {/* Payment Status */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Status Plaćanja*
              </label>
              <select
                value={selectedInvoice?.paymentStatus || "unpaid"}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setSelectedInvoice((prev) =>
                    prev
                      ? {
                          ...prev,
                          paymentStatus: e.target.value as
                            | "paid"
                            | "unpaid"
                            | "partial",
                        }
                      : null
                  )
                }
                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="paid">Plaćeno</option>
                <option value="unpaid">Neplaćeno</option>
                <option value="partial">Delimično</option>
              </select>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Način Plaćanja
              </label>
              <select
                value={selectedInvoice?.paymentMethod || ""}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setSelectedInvoice((prev) =>
                    prev
                      ? {
                          ...prev,
                          paymentMethod: e.target.value as
                            | "cash"
                            | "card"
                            | "insurance",
                        }
                      : null
                  )
                }
                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Izaberite način</option>
                <option value="cash">Gotovina</option>
                <option value="card">Kartica</option>
                <option value="insurance">Osiguranje</option>
              </select>
            </div>

            {/* Notes */}
            <div className="md:col-span-2">
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Napomene
              </label>
              <textarea
                value={notes}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                  setNotes(e.target.value)
                }
                className="w-full p-3 border border-gray-200 rounded-xl h-32 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Dodatne napomene o fakturi..."
              />
            </div>
          </div>

          {/* Summary */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <div className="space-y-2">
                <p className="text-gray-600">
                  Osnovica: {calculateSubtotal(services).toFixed(2)} RSD
                </p>
                <p className="text-gray-600">
                  PDV ({taxRate}%):{" "}
                  {((calculateSubtotal(services) * taxRate) / 100).toFixed(2)}{" "}
                  RSD
                </p>
                <p className="text-2xl font-bold text-blue-600">
                  Ukupno:{" "}
                  {calculateTotal(calculateSubtotal(services), taxRate).toFixed(
                    2
                  )}{" "}
                  RSD
                </p>
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    resetForm();
                  }}
                  className="px-6 py-3 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  Otkaži
                </button>
                <button
                  onClick={handleSaveInvoice}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl flex items-center gap-2 transition-colors"
                >
                  <PencilIcon className="w-5 h-5" />
                  {selectedInvoice ? "Sačuvaj izmene" : "Kreiraj fakturu"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        className="max-w-md"
      >
        <div className="p-8 text-center bg-white rounded-2xl">
          <div className="animate-pulse mb-6">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <TrashIcon className="w-10 h-10 text-red-600" />
            </div>
          </div>
          <h3 className="text-xl font-bold mb-4 text-gray-800">
            Potvrda brisanja
          </h3>
          <p className="mb-6 text-gray-600">
            Da li ste sigurni da želite da trajno obrišete fakturu{" "}
            {selectedInvoice?.id}?
          </p>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-6 py-3 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
            >
              Otkaži
            </button>
            <button
              onClick={handleDelete}
              className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl flex items-center gap-2 transition-colors"
            >
              <TrashIcon className="w-5 h-5" />
              Obriši
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Invoices;
