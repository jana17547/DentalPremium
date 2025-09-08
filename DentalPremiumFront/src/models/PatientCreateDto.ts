export interface PatientCreateDto {
  cardNumber: string;
  firstName: string;
  lastName: string;
  jmbg?: string;
  dateOfBirth?: string; // ISO string, npr. "2000-09-20"
  email?: string;
  phone?: string;
  address?: string;
  medicalHistory?: string;
}
