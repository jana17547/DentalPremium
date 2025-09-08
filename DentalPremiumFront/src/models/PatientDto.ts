export interface PatientDto {
    patientId: number;
    cardNumber: string;
    firstName: string;
    lastName: string;
    jmbg?: string;
    dateOfBirth?: string;
    email?: string;
    phone?: string;
    address?: string;
    medicalHistory?: string;
    createdAt: string;
    updatedAt: string;
  }
  