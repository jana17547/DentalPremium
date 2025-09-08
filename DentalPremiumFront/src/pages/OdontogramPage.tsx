import React, { useState, useEffect, useCallback } from "react";
import Modal from "react-modal";
import {
  FaPlus,
  FaTrash,
  FaPrint,
  FaMoneyBillWave,
  FaChevronDown,
  FaTimes,
  FaNotesMedical,
  FaHistory,
  FaUser,
  FaCalendarAlt,
  FaFileInvoiceDollar,
  FaTooth,
  FaTeeth,
  FaTeethOpen,
} from "react-icons/fa";

interface Tooth {
  id: string;
  name: string;
  variants: string[];
  quadrant: string;
}

interface Patient {
  id: string;
  name: string;
  birthDate: string;
  address: string;
  phone: string;
  email: string;
  insurance: string;
  medicalHistory: string;
}

interface Appointment {
  id: string;
  date: string;
  time: string;
  procedure: string;
  toothId?: string;
  price: number;
  status: "scheduled" | "completed" | "cancelled";
}

interface DentalProcedure {
  id: string;
  name: string;
  price: number;
  color: string;
  symbol: string;
}

interface ToothProcedure {
  procedure: DentalProcedure;
  toothId: string;
  date: string;
}

interface ToothStatus {
  isBabyTooth: boolean;
  hasRootRemnant: boolean;
  isMissing: boolean;
  notes: string[];
}

interface HistoryEntry {
  action: string;
  timestamp: string;
  user: string;
}

const upperTeeth: Tooth[] = [
  {
    id: "18",
    name: "Umnjak (3. molar)",
    variants: ["18", "18g"],
    quadrant: "Gornji desni",
  },
  {
    id: "17",
    name: "2. molar",
    variants: ["17", "17g"],
    quadrant: "Gornji desni",
  },
  {
    id: "16",
    name: "1. molar",
    variants: ["16", "16g"],
    quadrant: "Gornji desni",
  },
  {
    id: "15",
    name: "2. premolar",
    variants: ["15", "15g"],
    quadrant: "Gornji desni",
  },
  {
    id: "14",
    name: "1. premolar",
    variants: ["14", "14g"],
    quadrant: "Gornji desni",
  },
  {
    id: "13",
    name: "Kliker",
    variants: ["13", "13g"],
    quadrant: "Gornji desni",
  },
  {
    id: "12",
    name: "Bočni rezac",
    variants: ["12", "12g"],
    quadrant: "Gornji desni",
  },
  {
    id: "11",
    name: "Centralni rezac",
    variants: ["11", "11g"],
    quadrant: "Gornji desni",
  },
  {
    id: "21",
    name: "Centralni rezac",
    variants: ["21", "21g"],
    quadrant: "Gornji levi",
  },
  {
    id: "22",
    name: "Bočni rezac",
    variants: ["22", "22g"],
    quadrant: "Gornji levi",
  },
  {
    id: "23",
    name: "Kliker",
    variants: ["23", "23g"],
    quadrant: "Gornji levi",
  },
  {
    id: "24",
    name: "1. premolar",
    variants: ["24", "24g"],
    quadrant: "Gornji levi",
  },
  {
    id: "25",
    name: "2. premolar",
    variants: ["25", "25g"],
    quadrant: "Gornji levi",
  },
  {
    id: "26",
    name: "1. molar",
    variants: ["26", "26g"],
    quadrant: "Gornji levi",
  },
  {
    id: "27",
    name: "2. molar",
    variants: ["27", "27g"],
    quadrant: "Gornji levi",
  },
  {
    id: "28",
    name: "Umnjak (3. molar)",
    variants: ["28", "28g"],
    quadrant: "Gornji levi",
  },
];

const lowerTeeth: Tooth[] = [
  {
    id: "48",
    name: "Umnjak (3. molar)",
    variants: ["48", "48g"],
    quadrant: "Donji desni",
  },
  {
    id: "47",
    name: "2. molar",
    variants: ["47", "47g"],
    quadrant: "Donji desni",
  },
  {
    id: "46",
    name: "1. molar",
    variants: ["46", "46g"],
    quadrant: "Donji desni",
  },
  {
    id: "45",
    name: "2. premolar",
    variants: ["45", "45g"],
    quadrant: "Donji desni",
  },
  {
    id: "44",
    name: "1. premolar",
    variants: ["44", "44g"],
    quadrant: "Donji desni",
  },
  {
    id: "43",
    name: "Kliker",
    variants: ["43", "43g"],
    quadrant: "Donji desni",
  },
  {
    id: "42",
    name: "Bočni rezac",
    variants: ["42", "42g"],
    quadrant: "Donji desni",
  },
  {
    id: "41",
    name: "Centralni rezac",
    variants: ["41", "41g"],
    quadrant: "Donji desni",
  },
  {
    id: "31",
    name: "Centralni rezac",
    variants: ["31", "31g"],
    quadrant: "Donji levi",
  },
  {
    id: "32",
    name: "Bočni rezac",
    variants: ["32", "32g"],
    quadrant: "Donji levi",
  },
  { id: "33", name: "Kliker", variants: ["33", "33g"], quadrant: "Donji levi" },
  {
    id: "34",
    name: "1. premolar",
    variants: ["34", "34g"],
    quadrant: "Donji levi",
  },
  {
    id: "35",
    name: "2. premolar",
    variants: ["35", "35g"],
    quadrant: "Donji levi",
  },
  {
    id: "36",
    name: "1. molar",
    variants: ["36", "36g"],
    quadrant: "Donji levi",
  },
  {
    id: "37",
    name: "2. molar",
    variants: ["37", "37g"],
    quadrant: "Donji levi",
  },
  {
    id: "38",
    name: "Umnjak (3. molar)",
    variants: ["38", "38g"],
    quadrant: "Donji levi",
  },
];

const basicProcedures: DentalProcedure[] = [
  {
    id: "extraction",
    name: "Vađenje zuba",
    price: 30,
    color: "#FF5733",
    symbol: "E",
  },
  { id: "filling", name: "Plomba", price: 40, color: "#27AE60", symbol: "F" },
  { id: "implant", name: "Implant", price: 390, color: "#808080", symbol: "I" },
  { id: "crown", name: "Krunica", price: 100, color: "#F1C40F", symbol: "K" },
  {
    id: "cleaning",
    name: "Čišćenje kamenca",
    price: 30,
    color: "#3498DB",
    symbol: "C",
  },
];

Modal.setAppElement("#root");

const DentalChart = () => {
  // Patient data
  const [patient, setPatient] = useState<Patient>({
    id: "12345",
    name: "Marko Marković",
    birthDate: "1985-05-15",
    address: "Bulevar Oslobođenja 123, Novi Sad",
    phone: "+381641234567",
    email: "marko.markovic@example.com",
    insurance: "Dobrovoljno zdravstveno osiguranje",
    medicalHistory: "Alergija na penicilin",
  });

  // Appointments
  const [appointments, setAppointments] = useState<Appointment[]>([
    {
      id: "1",
      date: "2023-06-15",
      time: "10:00",
      procedure: "Kontrolni pregled",
      price: 0,
      status: "completed",
    },
    {
      id: "2",
      date: "2023-07-20",
      time: "14:30",
      procedure: "Vađenje zuba 36",
      toothId: "36",
      price: 30,
      status: "scheduled",
    },
  ]);

  // Dental procedures
  const [selectedProcedures, setSelectedProcedures] = useState<
    ToothProcedure[]
  >([]);
  const [toothStatuses, setToothStatuses] = useState<{
    [key: string]: ToothStatus;
  }>({});

  // UI state
  const [selectedTooth, setSelectedTooth] = useState<string | null>(null);
  const [procedureMenuOpen, setProcedureMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const [currentNote, setCurrentNote] = useState("");
  const [containerWidth, setContainerWidth] = useState(1200);
  const [chartScale, setChartScale] = useState(1);
  const [activeTab, setActiveTab] = useState<
    "chart" | "history" | "appointments" | "billing"
  >("chart");
  const [modalTab, setModalTab] = useState<"procedures" | "status" | "history">(
    "procedures"
  );
  const [isCreatingInvoice, setIsCreatingInvoice] = useState(false);

  useEffect(() => {
    const updateWidth = () => {
      const width = Math.min(window.innerWidth - 40, 1600);
      setContainerWidth(width);
      setChartScale(width / 1600);
    };

    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const handleToothClick = useCallback(
    (event: React.MouseEvent, toothId: string) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const viewportWidth = Math.max(
        document.documentElement.clientWidth || 0,
        window.innerWidth || 0
      );

      // Calculate menu position to stay within viewport
      let menuX = rect.left + window.scrollX;
      const menuWidth = 300;

      if (menuX + menuWidth > viewportWidth) {
        menuX = viewportWidth - menuWidth - 20;
      }

      setMenuPosition({
        x: menuX,
        y: rect.top + window.scrollY + 120 * chartScale,
      });
      setSelectedTooth(toothId);
      setProcedureMenuOpen(true);
    },
    [chartScale]
  );

  const addProcedure = (procedure: DentalProcedure) => {
    if (selectedTooth) {
      const newProcedure: ToothProcedure = {
        procedure,
        toothId: selectedTooth,
        date: new Date().toLocaleDateString(),
      };

      setSelectedProcedures((prev) => [...prev, newProcedure]);
      setProcedureMenuOpen(false);

      // Add to appointments if it's a new procedure
      if (
        !appointments.some(
          (a) => a.toothId === selectedTooth && a.procedure === procedure.name
        )
      ) {
        const newAppointment: Appointment = {
          id: Date.now().toString(),
          date: new Date().toISOString().split("T")[0],
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          procedure: procedure.name,
          toothId: selectedTooth,
          price: procedure.price,
          status: "completed",
        };
        setAppointments((prev) => [...prev, newAppointment]);
      }
    }
  };

  const removeProcedure = (id: string) => {
    setSelectedProcedures((prev) => prev.filter((p) => p.procedure.id !== id));
  };

  const toggleToothStatus = (statusKey: keyof ToothStatus) => {
    if (selectedTooth) {
      setToothStatuses((prev) => {
        const currentStatus = prev[selectedTooth] || {
          isBabyTooth: false,
          hasRootRemnant: false,
          isMissing: false,
          notes: [],
        };

        return {
          ...prev,
          [selectedTooth]: {
            ...currentStatus,
            [statusKey]: !currentStatus[statusKey],
          },
        };
      });
    }
  };

  const addNote = () => {
    if (selectedTooth && currentNote.trim()) {
      setToothStatuses((prev) => {
        const currentStatus = prev[selectedTooth] || {
          isBabyTooth: false,
          hasRootRemnant: false,
          isMissing: false,
          notes: [],
        };

        return {
          ...prev,
          [selectedTooth]: {
            ...currentStatus,
            notes: [...currentStatus.notes, currentNote],
          },
        };
      });
      setCurrentNote("");
    }
  };

  const createInvoice = () => {
    setIsCreatingInvoice(true);
    // In a real app, this would generate a PDF invoice
    setTimeout(() => {
      alert("Račun je generisan i poslat na štampač");
      setIsCreatingInvoice(false);
    }, 1500);
  };

  const renderTooth = (
    tooth: Tooth,
    index: number,
    groupStartY: number,
    isLower = false
  ) => {
    const computedToothWidth = 80 * chartScale;
    const computedToothHeight = 120 * chartScale;
    const marginHorizontal = 40 * chartScale;
    const spacing =
      (containerWidth - 2 * marginHorizontal) / (upperTeeth.length - 1);
    const x = marginHorizontal + index * spacing;

    const toothProcedures = selectedProcedures.filter(
      (p) => p.toothId === tooth.id
    );
    const toothStatus = toothStatuses[tooth.id];
    const hasImplant = toothProcedures.some(
      (p) => p.procedure.id === "implant"
    );
    const isMissing = toothStatus?.isMissing;
    const isBabyTooth = toothStatus?.isBabyTooth;
    const hasRootRemnant = toothStatus?.hasRootRemnant;

    return (
      <g
        key={tooth.id}
        transform={`translate(${x}, ${groupStartY})`}
        onClick={(e) => handleToothClick(e, tooth.id)}
        className="cursor-pointer transition-all duration-200 hover:opacity-90"
      >
        {isMissing ? (
          <>
            <rect
              x="0"
              y="0"
              width={computedToothWidth}
              height={computedToothHeight}
              fill="#f0f0f0"
              stroke="#ccc"
              strokeWidth={2 * chartScale}
              rx={5 * chartScale}
            />
            <text
              x={computedToothWidth / 2}
              y={computedToothHeight / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#999"
              fontSize={16 * chartScale}
              fontWeight="bold"
            >
              X
            </text>
          </>
        ) : hasImplant ? (
          <>
            <rect
              x="0"
              y="0"
              width={computedToothWidth}
              height={computedToothHeight}
              fill="url(#implantPattern)"
              stroke="#666"
              strokeWidth={2 * chartScale}
              rx={5 * chartScale}
            />
            <text
              x={computedToothWidth / 2}
              y={computedToothHeight / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#fff"
              fontSize={16 * chartScale}
              fontWeight="bold"
            >
              I
            </text>
          </>
        ) : (
          <>
            <image
              // href={`/teeth/${tooth.variants[0]}.png`}
              href={tooth.variants[1]}
              width={computedToothWidth}
              height={computedToothHeight}
              opacity={isBabyTooth ? 0.6 : 1}
            />
            {hasRootRemnant && (
              <text
                x={computedToothWidth / 2}
                y={computedToothHeight - 10}
                textAnchor="middle"
                fill="#f00"
                fontSize={12 * chartScale}
                fontWeight="bold"
              >
                R
              </text>
            )}
          </>
        )}

        {toothProcedures.map((proc, idx) => (
          <circle
            key={idx}
            cx={10 + idx * 15}
            cy={10}
            r={8 * chartScale}
            fill={proc.procedure.color}
            stroke="#fff"
            strokeWidth={2 * chartScale}
          />
        ))}

        <text
          x={computedToothWidth / 2}
          y={computedToothHeight + 20 * chartScale}
          textAnchor="middle"
          fontSize={14 * chartScale}
          fill="#2c3e50"
          fontWeight="600"
        >
          {tooth.id}
        </text>
      </g>
    );
  };

  const renderProcedureMenu = () => {
    return (
      <div
        className="absolute bg-white rounded-lg shadow-xl border border-gray-200 p-4 w-64 z-50"
        style={{
          left: `${menuPosition.x}px`,
          top: `${menuPosition.y}px`,
          maxHeight: "70vh",
          overflowY: "auto",
        }}
      >
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold">Procedure za zub {selectedTooth}</h3>
          <button
            onClick={() => setProcedureMenuOpen(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            <FaTimes size={14} />
          </button>
        </div>

        <div className="space-y-2">
          {basicProcedures.map((procedure) => (
            <div
              key={procedure.id}
              className="flex items-center p-2 hover:bg-gray-100 rounded cursor-pointer"
              onClick={() => addProcedure(procedure)}
            >
              <div
                className="w-6 h-6 rounded-full mr-2 flex items-center justify-center text-white text-xs"
                style={{ backgroundColor: procedure.color }}
              >
                {procedure.symbol}
              </div>
              <span className="text-sm flex-1">{procedure.name}</span>
              <span className="text-xs font-semibold text-green-600">
                €{procedure.price}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      <svg width="0" height="0">
        <defs>
          <pattern
            id="implantPattern"
            patternUnits="userSpaceOnUse"
            width="10"
            height="10"
          >
            <path d="M 0,10 L 10,0" stroke="#666" strokeWidth="1" />
            <path d="M 0,0 L 10,10" stroke="#666" strokeWidth="1" />
          </pattern>
        </defs>
      </svg>

      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
        {/* Patient Header */}
        <div className="bg-blue-600 text-white p-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
            <div>
              <h1 className="text-xl md:text-2xl font-bold flex items-center">
                <FaUser className="mr-2" />
                {patient.name}
              </h1>
              <p className="text-blue-100 mt-1">
                ID: {patient.id} | Datum rođenjaaaaaaaaaaaaa:{" "}
                {patient.birthDate} | Osiguranje: {patient.insurance}
              </p>
            </div>
            <button
              onClick={() => window.print()}
              className="mt-2 md:mt-0 bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors flex items-center"
            >
              <FaPrint className="mr-2" />
              Štampaj karton
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-col md:flex-row">
          {/* Sidebar */}
          <div className="w-full md:w-64 bg-gray-100 border-r border-gray-200">
            <nav className="p-4">
              <button
                className={`w-full flex items-center p-3 rounded-lg mb-2 ${
                  activeTab === "chart"
                    ? "bg-blue-100 text-blue-700"
                    : "hover:bg-gray-200"
                }`}
                onClick={() => setActiveTab("chart")}
              >
                <FaTooth className="mr-2" />
                Odontogram
              </button>
              <button
                className={`w-full flex items-center p-3 rounded-lg mb-2 ${
                  activeTab === "history"
                    ? "bg-blue-100 text-blue-700"
                    : "hover:bg-gray-200"
                }`}
                onClick={() => setActiveTab("history")}
              >
                <FaHistory className="mr-2" />
                Istorija lečenja
              </button>
              <button
                className={`w-full flex items-center p-3 rounded-lg mb-2 ${
                  activeTab === "appointments"
                    ? "bg-blue-100 text-blue-700"
                    : "hover:bg-gray-200"
                }`}
                onClick={() => setActiveTab("appointments")}
              >
                <FaCalendarAlt className="mr-2" />
                Termini
              </button>
              <button
                className={`w-full flex items-center p-3 rounded-lg ${
                  activeTab === "billing"
                    ? "bg-blue-100 text-blue-700"
                    : "hover:bg-gray-200"
                }`}
                onClick={() => setActiveTab("billing")}
              >
                <FaFileInvoiceDollar className="mr-2" />
                Finansije
              </button>
            </nav>

            <div className="p-4 border-t border-gray-200">
              <h3 className="font-semibold mb-2">Podaci o pacijentu</h3>
              <div className="text-sm space-y-1">
                <p>
                  <span className="font-medium">Adresa:</span> {patient.address}
                </p>
                <p>
                  <span className="font-medium">Telefon:</span> {patient.phone}
                </p>
                <p>
                  <span className="font-medium">Email:</span> {patient.email}
                </p>
                <p>
                  <span className="font-medium">Medicinski podaci:</span>{" "}
                  {patient.medicalHistory}
                </p>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 p-4">
            {activeTab === "chart" && (
              <div>
                <h2 className="text-xl font-bold mb-4 flex items-center">
                  <FaTeeth className="mr-2" />
                  Odontogram
                </h2>
                <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
                  <svg
                    width={containerWidth}
                    height={800 * chartScale}
                    viewBox={`0 0 ${containerWidth} ${800 * chartScale}`}
                    className="w-full"
                  >
                    {upperTeeth.map((tooth, index) =>
                      renderTooth(tooth, index, 60 * chartScale)
                    )}
                    {lowerTeeth.map((tooth, index) =>
                      renderTooth(tooth, index, 450 * chartScale, true)
                    )}
                    <path
                      d={`M ${containerWidth / 2} ${30 * chartScale} L ${
                        containerWidth / 2
                      } ${770 * chartScale}`}
                      stroke="#e2e8f0"
                      strokeWidth={1.5 * chartScale}
                      strokeDasharray="4 4"
                    />
                    <text
                      x={40 * chartScale}
                      y={30 * chartScale}
                      fontSize={14 * chartScale}
                      fontWeight="600"
                      fill="#4a5568"
                    >
                      Gornji desni (1. kvadrant)
                    </text>
                    <text
                      x={containerWidth - 40 * chartScale - 200 * chartScale}
                      y={30 * chartScale}
                      fontSize={14 * chartScale}
                      fontWeight="600"
                      fill="#4a5568"
                    >
                      Gornji levi (2. kvadrant)
                    </text>
                    <text
                      x={40 * chartScale}
                      y={440 * chartScale}
                      fontSize={14 * chartScale}
                      fontWeight="600"
                      fill="#4a5568"
                    >
                      Donji desni (4. kvadrant)
                    </text>
                    <text
                      x={containerWidth - 40 * chartScale - 200 * chartScale}
                      y={440 * chartScale}
                      fontSize={14 * chartScale}
                      fontWeight="600"
                      fill="#4a5568"
                    >
                      Donji levi (3. kvadrant)
                    </text>
                  </svg>
                </div>

                <div className="bg-white rounded-lg border border-gray-200 p-4">
                  <h3 className="font-semibold mb-3">Legenda</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                    {basicProcedures.map((procedure) => (
                      <div key={procedure.id} className="flex items-center">
                        <div
                          className="w-6 h-6 rounded-full mr-2 flex items-center justify-center text-white text-xs"
                          style={{ backgroundColor: procedure.color }}
                        >
                          {procedure.symbol}
                        </div>
                        <span className="text-sm">{procedure.name}</span>
                      </div>
                    ))}
                    <div className="flex items-center">
                      <div className="w-6 h-6 rounded mr-2 bg-gray-200 flex items-center justify-center text-xs">
                        X
                      </div>
                      <span className="text-sm">Nedostaje</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-6 h-6 rounded mr-2 bg-gray-200 opacity-60"></div>
                      <span className="text-sm">Mlečni zub</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-6 h-6 rounded mr-2 text-red-500 flex items-center justify-center text-xs font-bold">
                        R
                      </div>
                      <span className="text-sm">Zaostali koren</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "history" && (
              <div>
                <h2 className="text-xl font-bold mb-4 flex items-center">
                  <FaHistory className="mr-2" />
                  Istorija lečenja
                </h2>
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Datum
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Zub
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Procedura
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Cena
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {appointments
                          .filter((a) => a.status === "completed")
                          .map((appointment) => (
                            <tr key={appointment.id}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {appointment.date} {appointment.time}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {appointment.toothId || "-"}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {appointment.procedure}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                €{appointment.price}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "appointments" && (
              <div>
                <h2 className="text-xl font-bold mb-4 flex items-center">
                  <FaCalendarAlt className="mr-2" />
                  Termini
                </h2>
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold">Zakazani termini</h3>
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                      + Novi termin
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Datum
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Vreme
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Procedura
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Zub
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Akcije
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {appointments.map((appointment) => (
                          <tr key={appointment.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {appointment.date}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {appointment.time}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {appointment.procedure}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {appointment.toothId || "-"}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span
                                className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                  appointment.status === "completed"
                                    ? "bg-green-100 text-green-800"
                                    : appointment.status === "scheduled"
                                    ? "bg-blue-100 text-blue-800"
                                    : "bg-red-100 text-red-800"
                                }`}
                              >
                                {appointment.status === "completed"
                                  ? "Završeno"
                                  : appointment.status === "scheduled"
                                  ? "Zakazano"
                                  : "Otkazano"}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              <button className="text-blue-600 hover:text-blue-900 mr-3">
                                Izmeni
                              </button>
                              <button className="text-red-600 hover:text-red-900">
                                Otkaži
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "billing" && (
              <div>
                <h2 className="text-xl font-bold mb-4 flex items-center">
                  <FaFileInvoiceDollar className="mr-2" />
                  Finansije
                </h2>
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold">Istorija plaćanja</h3>
                    <button
                      onClick={createInvoice}
                      disabled={isCreatingInvoice}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400"
                    >
                      {isCreatingInvoice ? "Generiše se..." : "Kreiraj račun"}
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Datum
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Usluga
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Iznos
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Akcije
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {appointments
                          .filter((a) => a.status === "completed")
                          .map((appointment) => (
                            <tr key={appointment.id}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {appointment.date}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {appointment.procedure}{" "}
                                {appointment.toothId &&
                                  `(Zub ${appointment.toothId})`}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                €{appointment.price}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                  Plaćeno
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                <button className="text-blue-600 hover:text-blue-900">
                                  Štampaj
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                      <tfoot className="bg-gray-50">
                        <tr>
                          <td
                            colSpan={2}
                            className="px-6 py-4 text-sm font-medium text-gray-900"
                          >
                            Ukupno
                          </td>
                          <td className="px-6 py-4 text-sm font-bold text-gray-900">
                            €
                            {appointments
                              .filter((a) => a.status === "completed")
                              .reduce((sum, a) => sum + a.price, 0)}
                          </td>
                          <td colSpan={2}></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tooth Modal */}
      <Modal
        isOpen={!!selectedTooth && !procedureMenuOpen}
        onRequestClose={() => setSelectedTooth(null)}
        style={{
          content: {
            top: "50%",
            left: "50%",
            right: "auto",
            bottom: "auto",
            marginRight: "-50%",
            transform: "translate(-50%, -50%)",
            borderRadius: "12px",
            padding: "0",
            width: "90%",
            maxWidth: "800px",
            maxHeight: "90vh",
            overflow: "hidden",
          },
          overlay: {
            backgroundColor: "rgba(0,0,0,0.5)",
            backdropFilter: "blur(4px)",
            zIndex: 1000,
          },
        }}
        contentLabel="Zub detalji"
      >
        {selectedTooth && (
          <div className="divide-y divide-gray-200">
            <div className="bg-blue-600 text-white p-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <FaTooth />
                  Zub {selectedTooth} -{" "}
                  {
                    upperTeeth
                      .concat(lowerTeeth)
                      .find((t) => t.id === selectedTooth)?.name
                  }
                </h2>
                <button
                  onClick={() => setSelectedTooth(null)}
                  className="text-white hover:text-blue-200 transition-colors"
                >
                  <FaTimes />
                </button>
              </div>
            </div>

            <div className="flex border-b border-gray-200">
              <button
                className={`px-4 py-2 font-medium ${
                  modalTab === "procedures"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500"
                }`}
                onClick={() => setModalTab("procedures")}
              >
                Procedure
              </button>
              <button
                className={`px-4 py-2 font-medium ${
                  modalTab === "status"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500"
                }`}
                onClick={() => setModalTab("status")}
              >
                Status
              </button>
              <button
                className={`px-4 py-2 font-medium ${
                  modalTab === "history"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500"
                }`}
                onClick={() => setModalTab("history")}
              >
                Istorija
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-4">
              {modalTab === "procedures" && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center text-blue-600">
                    <FaNotesMedical className="mr-2" />
                    Izabrane procedure
                  </h3>

                  {selectedProcedures.filter((p) => p.toothId === selectedTooth)
                    .length > 0 ? (
                    <div className="space-y-3">
                      {selectedProcedures
                        .filter((p) => p.toothId === selectedTooth)
                        .map((tp, idx) => (
                          <div
                            key={idx}
                            className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200"
                          >
                            <div className="flex items-center">
                              <span
                                className="w-8 h-8 rounded-full flex items-center justify-center text-white mr-3"
                                style={{ backgroundColor: tp.procedure.color }}
                              >
                                {tp.procedure.symbol}
                              </span>
                              <div>
                                <p className="font-medium">
                                  {tp.procedure.name}
                                </p>
                                <p className="text-sm text-gray-500">
                                  {tp.date}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="font-bold text-green-600">
                                €{tp.procedure.price}
                              </span>
                              <button
                                onClick={() => removeProcedure(tp.procedure.id)}
                                className="text-red-500 hover:text-red-700 p-1"
                              >
                                <FaTrash />
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-4">
                      Nema izabranih procedura za ovaj zub
                    </p>
                  )}

                  <button
                    onClick={() => setProcedureMenuOpen(true)}
                    className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 w-full justify-center"
                  >
                    <FaPlus /> Dodaj proceduru
                  </button>
                </div>
              )}

              {modalTab === "status" && (
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-3 text-blue-600">
                      Status zuba
                    </h4>
                    <div className="space-y-2">
                      <label className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded cursor-pointer">
                        <input
                          type="checkbox"
                          checked={
                            toothStatuses[selectedTooth]?.isBabyTooth || false
                          }
                          onChange={() => toggleToothStatus("isBabyTooth")}
                          className="rounded text-blue-600 focus:ring-blue-500"
                        />
                        <span>Mlečan zub</span>
                      </label>
                      <label className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded cursor-pointer">
                        <input
                          type="checkbox"
                          checked={
                            toothStatuses[selectedTooth]?.hasRootRemnant ||
                            false
                          }
                          onChange={() => toggleToothStatus("hasRootRemnant")}
                          className="rounded text-blue-600 focus:ring-blue-500"
                        />
                        <span>Zaostali koren</span>
                      </label>
                      <label className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded cursor-pointer">
                        <input
                          type="checkbox"
                          checked={
                            toothStatuses[selectedTooth]?.isMissing || false
                          }
                          onChange={() => toggleToothStatus("isMissing")}
                          className="rounded text-blue-600 focus:ring-blue-500"
                        />
                        <span>Nedostaje</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-3 text-blue-600">
                      Beleške
                    </h4>
                    <div className="space-y-2">
                      {(toothStatuses[selectedTooth]?.notes || []).map(
                        (note, idx) => (
                          <div
                            key={idx}
                            className="p-2 bg-gray-50 rounded border border-gray-200"
                          >
                            <p className="text-sm">{note}</p>
                          </div>
                        )
                      )}
                    </div>
                    <div className="flex gap-2 mt-3">
                      <input
                        type="text"
                        value={currentNote}
                        onChange={(e) => setCurrentNote(e.target.value)}
                        placeholder="Dodaj novu belešku..."
                        className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
                        onKeyPress={(e) => e.key === "Enter" && addNote()}
                      />
                      <button
                        onClick={addNote}
                        disabled={!currentNote.trim()}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                      >
                        <FaPlus />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {modalTab === "history" && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center text-blue-600">
                    <FaHistory className="mr-2" />
                    Istorija promena
                  </h3>

                  <div className="space-y-3">
                    {appointments
                      .filter((a) => a.toothId === selectedTooth)
                      .map((appointment) => (
                        <div
                          key={appointment.id}
                          className="border-b border-gray-200 pb-3 last:border-0 last:pb-0"
                        >
                          <div className="text-sm text-gray-500 mb-1">
                            {appointment.date} {appointment.time} -{" "}
                            {appointment.status === "completed"
                              ? "Završeno"
                              : "Zakazano"}
                          </div>
                          <div className="text-gray-700">
                            {appointment.procedure} - €{appointment.price}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-gray-50 flex justify-end">
              <button
                onClick={() => {
                  setSelectedTooth(null);
                  setProcedureMenuOpen(true);
                }}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Kreiraj račun
              </button>
            </div>
          </div>
        )}
      </Modal>

      {procedureMenuOpen && renderProcedureMenu()}
    </div>
  );
};

export default DentalChart;
