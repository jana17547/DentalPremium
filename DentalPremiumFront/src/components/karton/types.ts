// src/types.ts
export type ToothStatus =
  | "healthy"
  | "extracted"
  | "filling"
  | "crown"
  | "implant"
  | "decayed"
  | "root_canal"
  | "missing";

export type ToothType = "incisor" | "canine" | "premolar" | "molar";
export type Quadrant =
  | "upper-right"
  | "upper-left"
  | "lower-left"
  | "lower-right";

export interface ToothData {
  number: number;
  status: ToothStatus;
  type: ToothType;
  quadrant: Quadrant;
  notes?: string;
  lastTreatment?: string;
  procedures?: string[];
}

export interface ProcedureOption {
  id: string;
  label: string;
  price: string;
  category: ProcedureCategory;
  color: string;
  icon: string;
}

export type ProcedureCategory =
  | "Oralna hirurgija"
  | "Parodontologija"
  | "Bolesti zuba"
  | "Protetika"
  | "Estetska stomatologija"
  | "Dečija i preventivna stomatologija"
  | "Ortodoncija";

export const PROCEDURE_OPTIONS: ProcedureOption[] = [
  {
    id: "extraction",
    label: "Ekstrakcija zuba",
    price: "50-150€",
    category: "Oralna hirurgija",
    color: "bg-red-100 text-red-800",
    icon: "🦷",
  },
  {
    id: "implant",
    label: "Implant",
    price: "400-800€",
    category: "Oralna hirurgija",
    color: "bg-blue-100 text-blue-800",
    icon: "⚓",
  },
  {
    id: "filling",
    label: "Plomba",
    price: "30-80€",
    category: "Bolesti zuba",
    color: "bg-yellow-100 text-yellow-800",
    icon: "🦷",
  },
  {
    id: "crown",
    label: "Krunica",
    price: "150-300€",
    category: "Protetika",
    color: "bg-purple-100 text-purple-800",
    icon: "👑",
  },
  {
    id: "root_canal",
    label: "Lečenje kanala",
    price: "80-150€",
    category: "Bolesti zuba",
    color: "bg-green-100 text-green-800",
    icon: "🧬",
  },
  {
    id: "cleaning",
    label: "Profesionalno čišćenje",
    price: "40-80€",
    category: "Dečija i preventivna stomatologija",
    color: "bg-teal-100 text-teal-800",
    icon: "✨",
  },
];
