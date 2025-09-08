import React, { useState, useMemo } from "react";
import { ToothData } from "./types";
import {
  ProcedureOption,
  PROCEDURE_OPTIONS,
} from "../../constants/procedureOptions";

interface TreatmentModalProps {
  tooth: ToothData | null;
  // Pozicija modala (x, y)
  position: { x: number; y: number };
  // Funkcija za zatvaranje
  onClose: () => void;
  // Funkcija za slanje izabranih procedura i beleški natrag parentu
  onSave: (
    tooth: ToothData,
    selectedProcedures: ProcedureOption[],
    notes: string
  ) => void;
}

const TreatmentModal: React.FC<TreatmentModalProps> = ({
  tooth,
  position,
  onClose,
  onSave,
}) => {
  const [selectedProcedures, setSelectedProcedures] = useState<
    ProcedureOption[]
  >([]);
  const [notes, setNotes] = useState("");

  // Ovaj hook se sada poziva uvek, bez obzira na uslov
  const groupedProcedures = useMemo(() => {
    return PROCEDURE_OPTIONS.reduce((acc, proc) => {
      if (!acc[proc.category]) {
        acc[proc.category] = [];
      }
      acc[proc.category].push(proc);
      return acc;
    }, {} as { [key: string]: ProcedureOption[] });
  }, []);

  // Sada proveravamo da li je zub definisan – ovde je uslovni return, ali hook-ovi su već pozvani!
  if (!tooth) return null;

  const handleAddProcedure = (option: ProcedureOption) => {
    // Sprečavamo duplikate ako je potrebno
    setSelectedProcedures((prev) => [...prev, option]);
  };

  const handleRemoveProcedure = (id: string) => {
    setSelectedProcedures((prev) => prev.filter((p) => p.id !== id));
  };

  const handleConfirm = () => {
    onSave(tooth, selectedProcedures, notes);
    onClose();
  };

  return (
    <div
      className="fixed z-50"
      style={{
        top: position.y,
        left: position.x,
        transform: "translate(-50%, 0)",
        maxWidth: "95vw",
        width: "400px",
      }}
    >
      <div className="bg-white rounded-xl shadow-xl border border-gray-200 p-4">
        {/* HEADER */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800">
            Tretman za zub {tooth.number}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            &#10005;
          </button>
        </div>

        {/* LISTA PROCEDURA */}
        <div className="h-[300px] overflow-y-auto space-y-4">
          {Object.entries(groupedProcedures).map(([category, procs]) => (
            <div key={category}>
              <h4 className="font-semibold text-blue-600 mb-2">{category}</h4>
              <div className="space-y-2">
                {procs.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between bg-gray-50 hover:bg-gray-100 p-2 rounded cursor-pointer"
                    onClick={() => handleAddProcedure(p)}
                  >
                    <span>{p.label}</span>
                    <span className="font-medium text-gray-600">{p.price}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* ODABRANE STAVKE */}
        {selectedProcedures.length > 0 && (
          <div className="mt-4 border-t pt-4 border-gray-200">
            <h4 className="font-medium text-gray-700 mb-2">
              Odabrane procedure:
            </h4>
            <div className="space-y-2">
              {selectedProcedures.map((proc) => (
                <div
                  key={proc.id}
                  className="flex items-center justify-between bg-blue-50 p-2 rounded"
                >
                  <span>
                    {proc.label}{" "}
                    <span className="text-sm text-gray-600">
                      ({proc.price})
                    </span>
                  </span>
                  <button
                    onClick={() => handleRemoveProcedure(proc.id)}
                    className="text-sm text-red-600 hover:text-red-800"
                  >
                    Ukloni
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BELEŠKE */}
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Beleške
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500"
            rows={2}
            placeholder="Unesite dodatne napomene..."
          />
        </div>

        {/* DUGMAD */}
        <div className="flex justify-end gap-3 mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-50"
          >
            Otkaži
          </button>
          <button
            onClick={handleConfirm}
            disabled={selectedProcedures.length === 0}
            className={`px-4 py-2 rounded text-white ${
              selectedProcedures.length === 0
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            Unesi intervenciju
          </button>
        </div>
      </div>
    </div>
  );
};

export default TreatmentModal;
