// src/pages/PatientProfile.tsx
import React, { useState, useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import DentalChart from "../components/karton/DentalChart";
import ToothActions from "../components/karton/ToothActions";
import { Tooth, Treatment, ToothState, Visit } from "../components/types";
import "../styles/dental.css";

// Static list of available treatments
const treatments: Treatment[] = [
  {
    id: "t1",
    category: "ORALNA HIRURGIJA",
    name: "Rutinsko vađenje zuba",
    price: "€30",
    color: "#FF6B6B",
  },
  {
    id: "t2",
    category: "ORALNA HIRURGIJA",
    name: "Komplikovano vađenje",
    price: "€50",
    color: "#FF6B6B",
  },
  {
    id: "t3",
    category: "ORALNA HIRURGIJA",
    name: "Vađenje impaktiranog umnjaka",
    price: "€100",
    color: "#FF6B6B",
  },
  {
    id: "t4",
    category: "IMPLANTOLOGIJA",
    name: "Implant Straumann",
    price: "€590",
    color: "#4ECDC4",
  },
  {
    id: "t5",
    category: "IMPLANTOLOGIJA",
    name: "Implant Neodent",
    price: "€390",
    color: "#4ECDC4",
  },
  // …etc…
];

// DTO tipovi za odgovor sa servera
interface ProcedureDto {
  procedureId: number;
  code: string;
  name: string;
  price: number;
  category: string;
  color: string;
  icon?: string;
}
interface ToothDto {
  toothId: number;
  toothNumber: number;
  status: string;
  notes?: string;
  crownImagePath?: string;
  rootImagePath?: string;
  treatments: Array<{
    treatmentHistoryId: number;
    toothNumber: number;
    toothPart: string;
    procedure?: ProcedureDto;
  }>;
}
interface DentalRecordDto {
  dentalRecordId: number;
  patientId: number;
  notes?: string;
  teeth: ToothDto[];
}
interface PatientDetailDto {
  patientId: number;
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  phone?: string;
  email?: string;
  address?: string;
  allergies?: string;
  generalNotes?: string;
  dentalRecord?: DentalRecordDto;
}

const PatientProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const patientId = Number(id);
  const [patient, setPatient] = useState<PatientDetailDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(Date.now());

  const [state, setState] = useState<Record<string, ToothState>>({});
  const [selected, setSelected] = useState<Tooth | null>(null);
  const [notes, setNotes] = useState("");

  const refreshPatient = async () => {
    try {
      const res = await fetch(`/api/Patients/${patientId}`);
      if (!res.ok) throw new Error(`API greška ${res.status}`);
      const data: PatientDetailDto = await res.json();
      setPatient(data);

      const initState: Record<string, ToothState> = {};
      data.dentalRecord?.teeth.forEach((t) => {
        const mapped = t.treatments.map((tt) => ({
          id: tt.procedure?.procedureId.toString() || "",
          category: tt.procedure?.category || "",
          name: tt.procedure?.name || "",
          price: tt.procedure?.price.toString() || "",
          color: tt.procedure?.color || "",
        }));
        initState[t.toothNumber.toString()] = {
          treatments: mapped,
          extraction: t.status.toLowerCase() === "extracted",
          notes: t.notes || "",
        };
      });
      setState(initState);
    } catch (e) {
      console.error("Refetch error:", e);
    }
  };

  const updateToothImage = async (
    patientId: number,
    toothId: number,
    part: "crown" | "root",
    base64Image: string
  ) => {
    await fetch(`/api/Teeth/${patientId}/teeth/${toothId}/image`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ Part: part, Base64Image: base64Image }),
    });

    await refreshPatient();
  };

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/Patients/${id}`, {
          headers: { Accept: "application/json" },
        });
        if (!res.ok) {
          const txt = await res.text();
          throw new Error(`API greška ${res.status}: ${txt}`);
        }
        const data: PatientDetailDto = await res.json();
        setPatient(data);
        setReloadKey(Date.now()); // svaki put kad učitamo pacijenta, ažuriramo reload key

        // init each tooth’s local state
        const init: Record<string, ToothState> = {};
        data.dentalRecord?.teeth.forEach((t) => {
          const mapped = t.treatments.map((tt) => ({
            id: tt.procedure?.procedureId.toString() || "",
            category: tt.procedure?.category || "",
            name: tt.procedure?.name || "",
            price: tt.procedure?.price.toString() || "",
            color: tt.procedure?.color || "",
          }));
          init[t.toothNumber.toString()] = {
            treatments: mapped,
            extraction: t.status.toLowerCase() === "extracted",
            notes: t.notes || "",
          };
        });
        setState(init);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const generateImageUrl = (path?: string) => {
    const version = new Date().getTime(); // unikatni timestamp
    return path ? `${path}?v=${version}` : undefined;
  };

  const [upperTeeth, lowerTeeth] = useMemo(() => {
    const ups: Tooth[] = [];
    const lows: Tooth[] = [];

    patient?.dentalRecord?.teeth.forEach((dto) => {
      const num = dto.toothNumber;
      const key = num.toString();
      let quadrant = "";
      if (num >= 11 && num <= 18) quadrant = "Gornji desni";
      else if (num >= 21 && num <= 28) quadrant = "Gornji levi";
      else if (num >= 31 && num <= 38) quadrant = "Donji levi";
      else quadrant = "Donji desni";

      const version = new Date().getTime();

      // izdvaja samo ime fajla (npr. "18.png" ili "18_crown.png")
      const crownPath = dto.crownImagePath
        ? `${dto.crownImagePath}?v=${version}`
        : `/placeholder.png`;
      const rootPath = dto.rootImagePath
        ? `${dto.rootImagePath}?v=${version}`
        : crownPath; // ili neki drugi fallback

      const tooth: Tooth = {
        id: key,
        name: `Zub ${key}`,
        variants: [crownPath, rootPath],
        quadrant:
          num >= 11 && num <= 18
            ? "Gornji desni"
            : num >= 21 && num <= 28
            ? "Gornji levi"
            : num >= 31 && num <= 38
            ? "Donji levi"
            : "Donji desni",
      };
      (num < 30 ? ups : lows).push(tooth);
    });
    return [ups, lows];
  }, [patient, reloadKey]);
  // ── EARLY RETURNS ──────────────────────────────────────────────────────────────
  if (loading) return <div>Učitavanje podataka…</div>;
  if (error) return <div className="text-red-500">Greška: {error}</div>;
  if (!patient) return <div>Pacijent nije pronađen</div>;
  if (!patient.dentalRecord)
    return <div>Pacijent još nema kreiran karton zuba.</div>;

  // click handler
  const onToothClick = (t: Tooth) => {
    console.log("Clicked tooth:", t.id);
    setSelected((prev) => (prev?.id === t.id ? null : t));
    setNotes(state[t.id]?.notes || "");
  };

  return (
    <div className="dental-chart-container">
      {/* ── Patient Card ─────────────────────────────────────────────── */}
      <div className="patient-card">
        <div className="patient-header">
          <h2 className="patient-name">
            {patient.firstName}{" "}
            <span className="patient-lastname">{patient.lastName}</span>
          </h2>
        </div>
        <div className="patient-meta">
          <span>
            Datum rođenja:{" "}
            {patient.dateOfBirth
              ? new Date(patient.dateOfBirth).toLocaleDateString("sr-RS")
              : "-"}
          </span>
          <span>Telefon: {patient.phone ?? "-"}</span>
          <span>Email: {patient.email ?? "-"}</span>
          <span>Adresa: {patient.address ?? "-"}</span>
        </div>
        <p className="patient-allergies">
          <span className="label">Alergije:</span> {patient.allergies ?? "Nema"}
        </p>
        {patient.generalNotes && (
          <div className="patient-notes">
            <strong>Opšte napomene:</strong> {patient.generalNotes}
          </div>
        )}
      </div>

      {/* ── Dental Chart ─────────────────────────────────────────────── */}
      <h1 className="chart-title">Dentalni karton</h1>
      <DentalChart
        upperTeeth={upperTeeth}
        lowerTeeth={lowerTeeth}
        teethState={state}
        selectedTooth={selected}
        onToothClick={onToothClick}
      />

      {/* ── ToothActions Modal ───────────────────────────────────────── */}
      {selected && (
        <div className="tooth-modal">
          <ToothActions
            tooth={selected}
            state={state[selected.id]!}
            notes={notes}
            treatments={treatments}
            onClose={() => setSelected(null)}
            onNotesChange={(txt) => {
              setNotes(txt);
              setState((s) => ({
                ...s,
                [selected.id]: { ...s[selected.id]!, notes: txt },
              }));
            }}
            onToggleExtraction={() => {
              setState((s) => {
                const cur = s[selected.id]!;
                return {
                  ...s,
                  [selected.id]: {
                    ...s[selected.id]!,
                    extraction: !s[selected.id]!.extraction,
                  },
                };
              });
            }}
            onTreatmentSelect={(tr) => {
              setState((s) => {
                const cur = s[selected.id]!;
                const exists = cur.treatments.some((x) => x.id === tr.id);
                return {
                  ...s,
                  [selected.id]: {
                    ...cur,
                    treatments: exists
                      ? cur.treatments.filter((x) => x.id !== tr.id)
                      : [...cur.treatments, tr],
                  },
                };
              });
            }}
            onConditionPaint={async (toothId, { crown, root }) => {
              await updateToothImage(
                patientId,
                Number(toothId),
                "crown",
                crown
              );
              await updateToothImage(patientId, Number(toothId), "root", root);
              await refreshPatient();
            }}
          />
        </div>
      )}

      {/* ── Save Button ──────────────────────────────────────────────── */}
      <div className="save-section">
        <button
          className="save-button"
          onClick={() => alert("Karton sačuvan ✅")}
        >
          Sačuvaj karton
        </button>
      </div>
    </div>
  );
};

export default PatientProfile;
