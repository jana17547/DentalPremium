import { TreatmentHistoryDto } from "./TreatmentHistoryDto";

export interface PatientWithHistoryDto {
  patientId: number;
  cardNumber: string;
  firstName: string;
  lastName: string;
  jmbg?: string;
  dateOfBirth?: string; // mozes i Date da koristis ako preferiras
  email?: string;
  phone?: string;
  address?: string;
  medicalHistory?: string;
  createdAt?: string;
  updatedAt?: string;

  // Opciono polje, ako hoćeš da se ažurira i istorija prilikom izmene pacijenta
  treatmentHistory?: TreatmentHistoryDto;
}
