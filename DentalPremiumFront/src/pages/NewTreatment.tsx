import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";

//
// POMOĆNE FUNKCIJE I TIPOVI
//

// Tip koji definiše oblik zuba (kruna, koreni, dimenzije)
type ToothShape = {
  crown: string;
  roots: string[];
  width: number;
  height: number;
};

// Funkcija koja vraća SVG putanje za krunu i korene zuba
const getToothShape = (number: number): ToothShape => {
  const toothType = number % 10;
  if (toothType <= 2) {
    return {
      crown: "M10 8 Q15 2 20 8 Q22 12 20 16 L18 34 Q15 38 12 34 Q10 30 12 26 Z",
      roots: ["M15 34 Q15 42 15 50"],
      width: 30,
      height: 50,
    };
  } else if (toothType === 3) {
    return {
      crown: "M12 6 Q16 2 20 6 Q22 10 20 14 L18 36 Q16 40 14 36 Q12 32 14 28 Z",
      roots: ["M16 36 Q16 44 16 52"],
      width: 28,
      height: 52,
    };
  } else if (toothType <= 5) {
    return {
      crown:
        "M8 10 Q14 4 22 10 Q24 14 22 18 L20 36 Q16 40 12 36 Q10 32 12 28 Z",
      roots: ["M14 36 Q14 44 14 52", "M18 36 Q18 44 18 52"],
      width: 30,
      height: 54,
    };
  } else {
    return {
      crown:
        "M6 12 Q12 4 24 12 Q26 16 24 20 L22 38 Q18 44 14 38 Q12 34 14 30 Z",
      roots: [
        "M12 38 Q12 46 12 54",
        "M16 38 Q16 46 16 54",
        "M20 38 Q20 46 20 54",
      ],
      width: 36,
      height: 58,
    };
  }
};

//
// COMPONENTA ZA ANIMIRANE IKONICE TRETMANA
//
interface TreatmentIconProps {
  type: string;
}
const TreatmentIcon: React.FC<TreatmentIconProps> = ({ type }) => {
  switch (type) {
    case "implant":
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          className="animate-pulse"
        >
          <path
            d="M12 2 L15 5 L12 8 L9 5 Z M12 8 L12 16 M9 16 L15 16"
            stroke="#4B5563"
            strokeWidth="1.5"
            fill="none"
          />
          <path
            d="M6 16 L18 16 L18 22 L6 22 Z"
            fill="#CBD5E1"
            stroke="#4B5563"
            strokeWidth="1"
          />
        </svg>
      );
    case "filling":
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          className="animate-pulse"
        >
          <rect x="8" y="8" width="8" height="8" fill="#3B82F6" />
        </svg>
      );
    case "endodontic":
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          className="animate-pulse"
        >
          <line x1="12" y1="5" x2="12" y2="19" stroke="red" strokeWidth="2" />
          <line x1="5" y1="12" x2="19" y2="12" stroke="red" strokeWidth="2" />
        </svg>
      );
    case "crown":
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          className="animate-bounce"
        >
          <polygon
            points="4,17 8,9 12,17 16,9 20,17"
            fill="gold"
            stroke="orange"
            strokeWidth="1"
          />
        </svg>
      );
    default:
      return null;
  }
};

//
// COMPONENTA ZA DENTALNI PRIKAZ
//
interface DentalChartProps {
  selectedTeeth: { [toothNumber: number]: number[] };
  toothTreatments: { [toothNumber: number]: string };
  onCrownClick: (toothNumber: number) => void;
  onRootClick: (toothNumber: number, rootIndex: number) => void;
}
const DentalChart: React.FC<DentalChartProps> = ({
  selectedTeeth,
  toothTreatments,
  onCrownClick,
  onRootClick,
}) => {
  const Tooth: React.FC<{ number: number; selectedRoots: number[] }> = ({
    number,
    selectedRoots,
  }) => {
    const shape = getToothShape(number);
    const isUpper = number < 40;
    const treatment = toothTreatments[number];
    const isImplant = treatment === "implant";
    // Ako je zub označen kao "EXT" (izvlačenje) – disabled stilovi
    const disabledStyles =
      treatment === "EXT" ? "opacity-50 grayscale pointer-events-none" : "";
    // Definišemo gradient prema tipu tretmana
    const gradientId =
      treatment === "filling"
        ? "toothGradientFill"
        : treatment === "endodontic"
        ? "toothGradientEndo"
        : treatment === "crown"
        ? "toothGradientCrown"
        : treatment === "EXT"
        ? "toothGradientExtracted"
        : "toothGradient";
    const gradientStops =
      treatment === "filling"
        ? [
            { offset: "0%", stopColor: "#ffffff" },
            { offset: "100%", stopColor: "#e0e0e0" },
          ]
        : treatment === "endodontic"
        ? [
            { offset: "0%", stopColor: "#ffe6e6" },
            { offset: "100%", stopColor: "#ffcccc" },
          ]
        : treatment === "crown"
        ? [
            { offset: "0%", stopColor: "#fff8dc" },
            { offset: "100%", stopColor: "#ffd700" },
          ]
        : treatment === "EXT"
        ? [
            { offset: "0%", stopColor: "#d1d5db" },
            { offset: "100%", stopColor: "#9ca3af" },
          ]
        : [
            { offset: "0%", stopColor: "#fef3c7" },
            { offset: "60%", stopColor: "#fde68a" },
            { offset: "100%", stopColor: "#fcd34d" },
          ];

    const ImplantScrew = () => (
      <svg width={40} height={60} viewBox="0 0 40 60" className="text-gray-400">
        <defs>
          <linearGradient id="screwGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e5e7eb" />
            <stop offset="50%" stopColor="#d1d5db" />
            <stop offset="100%" stopColor="#9ca3af" />
          </linearGradient>
        </defs>
        <rect
          x="15"
          y="10"
          width="10"
          height="40"
          fill="url(#screwGradient)"
          rx="2"
        />
        <path d="M15 10 L25 10 L20 5 Z M15 50 L25 50 L20 55 Z" fill="#9ca3af" />
        {[15, 25, 35, 45].map((y) => (
          <line
            key={y}
            x1="12"
            y1={y.toString()}
            x2="28"
            y2={y.toString()}
            stroke="#4b5563"
            strokeWidth="1"
          />
        ))}
      </svg>
    );

    return (
      <div className="relative cursor-pointer transition-transform hover:scale-105">
        {isImplant ? (
          <div className="relative">
            <ImplantScrew />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 text-[7px] font-bold text-gray-600">
              {number}
            </div>
          </div>
        ) : (
          <svg
            width={shape.width}
            height={shape.height}
            viewBox={`0 0 ${shape.width} ${shape.height}`}
            className={`${
              selectedRoots.length ? "drop-shadow-lg" : ""
            } ${disabledStyles}`}
          >
            <defs>
              <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
                {gradientStops.map((stop, i) => (
                  <stop
                    key={i}
                    offset={stop.offset}
                    stopColor={stop.stopColor}
                  />
                ))}
              </linearGradient>
            </defs>
            <g
              transform={
                isUpper
                  ? `rotate(180, ${shape.width / 2}, ${shape.height / 2})`
                  : ""
              }
            >
              <path
                d={shape.crown}
                fill={`url(#${gradientId})`}
                stroke="#f59e0b"
                strokeWidth="1"
                className="transition-colors"
                onClick={
                  treatment === "EXT" ? undefined : () => onCrownClick(number)
                }
              />
              <g className="stroke-amber-900 stroke-[2.5]">
                {shape.roots.map((d, i) => (
                  <path
                    key={i}
                    d={d}
                    onClick={
                      treatment === "EXT"
                        ? undefined
                        : (e) => {
                            e.stopPropagation();
                            onRootClick(number, i);
                          }
                    }
                    className={
                      selectedTeeth[number]?.includes(i)
                        ? "fill-amber-200 cursor-pointer"
                        : "fill-transparent cursor-pointer"
                    }
                  />
                ))}
              </g>
            </g>
            <text
              x="50%"
              y={isUpper ? "20%" : "80%"}
              textAnchor="middle"
              className={`text-[8px] font-bold ${
                selectedRoots.length ? "fill-blue-600" : "fill-gray-600"
              }`}
            >
              {number}
            </text>
          </svg>
        )}
        {treatment && !isImplant && treatment !== "EXT" && (
          <div className="absolute top-0 right-0 transform translate-x-1/2 -translate-y-1/2">
            <TreatmentIcon type={treatment} />
          </div>
        )}
        {selectedRoots.length > 0 && treatment !== "EXT" && (
          <div className="absolute inset-0 border-2 border-blue-300 rounded-lg pointer-events-none animate-pulse" />
        )}
      </div>
    );
  };

  const upperTeeth = [
    18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28,
  ];
  const lowerTeeth = [
    31, 32, 33, 34, 35, 36, 37, 38, 48, 47, 46, 45, 44, 43, 42, 41,
  ];

  return (
    <div className="w-full bg-gradient-to-b from-cyan-50 to-blue-50 p-6 rounded-xl">
      {/* Gornja vilica */}
      <div className="flex flex-wrap justify-center gap-4 mb-12">
        {upperTeeth.map((num) => (
          <Tooth
            key={num}
            number={num}
            selectedRoots={selectedTeeth[num] || []}
          />
        ))}
      </div>
      {/* Donja vilica */}
      <div className="flex flex-wrap justify-center gap-4">
        {lowerTeeth.map((num) => (
          <Tooth
            key={num}
            number={num}
            selectedRoots={selectedTeeth[num] || []}
          />
        ))}
      </div>
    </div>
  );
};

//
// GLAVNA FORMA – Novi Tretman, Cenovnik i Modal za Račun
//
const NewTreatment: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    selectedTeeth: {} as { [toothNumber: number]: number[] },
    selectedProcedures: [] as string[],
    notes: "",
    date: new Date().toISOString().split("T")[0],
  });

  // Dummy podaci za tretmane zuba – proširi ili promeni po potrebi
  const [toothTreatments, setToothTreatments] = useState<{
    [toothNumber: number]: string;
  }>({
    14: "implant",
    15: "filling",
    23: "endodontic",
    34: "crown",
    11: "EXT", // primer: izvađen zub
  });

  const procedures = [
    {
      id: "EXT",
      name: "Ekstrakcija zuba",
      price: 50,
      category: "Oralna hirurgija",
      color: "bg-red-200",
    },
    {
      id: "FILL",
      name: "Kompozitna plomba",
      price: 35,
      category: "Konzervativa",
      color: "bg-blue-200",
    },
    {
      id: "RCT",
      name: "Endodoncija",
      price: 80,
      category: "Endodoncija",
      color: "bg-green-200",
    },
    {
      id: "CROWN",
      name: "Krunica",
      price: 150,
      category: "Protetika",
      color: "bg-yellow-200",
    },
  ];

  const categories = [...new Set(procedures.map((p) => p.category))];

  const handleCrownClick = (toothNumber: number) => {
    const shape = getToothShape(toothNumber);
    const current = formData.selectedTeeth[toothNumber] || [];
    if (current.length === shape.roots.length) {
      setFormData((prev) => {
        const newSelected = { ...prev.selectedTeeth };
        delete newSelected[toothNumber];
        return { ...prev, selectedTeeth: newSelected };
      });
    } else {
      const allRoots = shape.roots.map((_, i) => i);
      setFormData((prev) => ({
        ...prev,
        selectedTeeth: { ...prev.selectedTeeth, [toothNumber]: allRoots },
      }));
    }
  };

  const handleRootClick = (toothNumber: number, rootIndex: number) => {
    const current = formData.selectedTeeth[toothNumber] || [];
    if (current.includes(rootIndex)) {
      const updatedRoots = current.filter((r) => r !== rootIndex);
      setFormData((prev) => {
        const newSelected = {
          ...prev.selectedTeeth,
          [toothNumber]: updatedRoots,
        };
        if (updatedRoots.length === 0) {
          delete newSelected[toothNumber];
        }
        return { ...prev, selectedTeeth: newSelected };
      });
    } else {
      setFormData((prev) => ({
        ...prev,
        selectedTeeth: {
          ...prev.selectedTeeth,
          [toothNumber]: [...current, rootIndex],
        },
      }));
    }
  };

  const calculateTotal = () => {
    return formData.selectedProcedures.reduce((total, procId) => {
      const procedure = procedures.find((p) => p.id === procId);
      return total + (procedure?.price || 0);
    }, 0);
  };

  const [showModal, setShowModal] = useState(false);
  const [manualTotal, setManualTotal] = useState(calculateTotal());

  const handleGenerateInvoice = () => {
    const total = calculateTotal();
    setManualTotal(total);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
  };

  const handleInvoiceUpdate = () => {
    console.log("Final Invoice Total:", manualTotal);
    setShowModal(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Treatment data:", formData, toothTreatments);
    navigate(`/patients/${id}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Navigacija i naslov */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 bg-white hover:bg-gray-100 px-4 py-2 rounded-lg shadow-sm"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Nazad
        </button>
        <h1 className="text-2xl font-bold">Novi Tretman</h1>
        <div className="text-lg font-semibold bg-blue-100 text-blue-800 px-4 py-2 rounded-lg">
          Ukupno: {calculateTotal()}€
        </div>
      </div>

      {/* Forma */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-sm overflow-hidden"
      >
        <div className="p-6">
          <DentalChart
            selectedTeeth={formData.selectedTeeth}
            toothTreatments={toothTreatments}
            onCrownClick={handleCrownClick}
            onRootClick={handleRootClick}
          />
        </div>

        <div className="p-6 border-t">
          <h2 className="text-xl font-semibold mb-4">Dentalne procedure</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {categories.map((category) => (
              <div key={category} className="border rounded-lg p-4">
                <h3 className="text-lg font-medium mb-3">{category}</h3>
                <div className="space-y-2">
                  {procedures
                    .filter((p) => p.category === category)
                    .map((procedure) => (
                      <label
                        key={procedure.id}
                        className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors ${
                          formData.selectedProcedures.includes(procedure.id)
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-blue-300"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={formData.selectedProcedures.includes(
                            procedure.id
                          )}
                          onChange={() =>
                            setFormData((prev) => ({
                              ...prev,
                              selectedProcedures:
                                prev.selectedProcedures.includes(procedure.id)
                                  ? prev.selectedProcedures.filter(
                                      (p) => p !== procedure.id
                                    )
                                  : [...prev.selectedProcedures, procedure.id],
                            }))
                          }
                          className="mr-3"
                        />
                        <div
                          className={`w-4 h-4 rounded-full ${procedure.color} mr-3`}
                        />
                        <div className="flex-1">
                          <div className="flex justify-between">
                            <span>{procedure.name}</span>
                            <span className="font-medium">
                              {procedure.price}€
                            </span>
                          </div>
                        </div>
                      </label>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 bg-gray-50 border-t flex justify-between items-center">
          <div className="font-medium">
            Odabrano: {Object.keys(formData.selectedTeeth).length} zuba |{" "}
            {formData.selectedProcedures.length} procedura
          </div>
          <div className="flex gap-4">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg disabled:bg-gray-400 disabled:cursor-not-allowed transition"
              disabled={formData.selectedProcedures.length === 0}
            >
              Sačuvaj tretman ({calculateTotal()}€)
            </button>
            <button
              type="button"
              onClick={handleGenerateInvoice}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition"
            >
              Generiši račun
            </button>
          </div>
        </div>
      </form>

      {/* Modal za račun */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg w-96">
            <h2 className="text-xl font-bold mb-4">Račun</h2>
            <p className="mb-4">Vaša ukupna cena je: {manualTotal}€</p>
            <input
              type="number"
              value={manualTotal}
              onChange={(e) => setManualTotal(parseFloat(e.target.value))}
              className="w-full p-2 border rounded-md mb-4"
            />
            <div className="flex justify-end gap-4">
              <button
                onClick={handleModalClose}
                className="px-4 py-2 bg-gray-300 rounded-md"
              >
                Odustani
              </button>
              <button
                onClick={handleInvoiceUpdate}
                className="px-4 py-2 bg-green-600 text-white rounded-md"
              >
                Potvrdi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewTreatment;
