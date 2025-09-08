// src/types/index.ts

/** ---------------------------------
 *  Domain Interfaces & Enums
 * ---------------------------------*/
export type Disease =
  | "caries"
  | "periodontitis"
  | "filling"
  | "crown"
  | "fracture"
  | "implant";

export interface Treatment {
  id: string;
  category: string;
  name: string;
  price: string;
  color: string;
}

export interface ToothState {
  treatments: Treatment[];
  extraction: boolean;
  notes: string;
  condition?: Disease; // bojenje stanja
}

export interface Tooth {
  id: string;
  name: string;
  variants: string[]; // [occlusal, side]
  quadrant: string;
}

export interface Visit {
  id: string;
  date: string;
  reason: string;
}

export interface Patient {
  firstName: string;
  lastName: string;
  allergies?: string;
  visits?: Visit[];
}
