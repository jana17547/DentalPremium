export interface DoctorDto {
  // Ako kreiraš novog doktora, doctorId može biti opcionalan (baca se iz baze)
  doctorId?: number;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  specialization?: string;
}
