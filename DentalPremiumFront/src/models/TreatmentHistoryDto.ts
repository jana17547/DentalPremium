export interface TreatmentHistoryDto {
  patientId: number;
  appointmentId?: number;
  doctorId: number;
  treatmentDate: string; // ISO string, npr. "2025-09-20"
  procedure: string;
  notes?: string;
}
