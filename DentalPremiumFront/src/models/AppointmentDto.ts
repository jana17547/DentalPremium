/**
 * Model podataka o terminu.
 */
export interface AppointmentDto {
  /**
   * Jedinstveni identifikator termina.
   */
  appointmentId: number;
  /**
   * ID pacijenta kome termin pripada.
   */
  patientId: number;
  /**
   * ID doktora koji vodi termin.
   */
  doctorId: number;
  /**
   * Datum termina u ISO formatu (npr. "2025-04-13T21:40:42.289Z").
   */
  appointmentDate: string;
  /**
   * Vreme termina (npr. "08:30").
   */
  appointmentTime: string;
  /**
   * Trajanje termina u minutima.
   */
  duration: number;
  /**
   * Napomene vezane za termin.
   */
  notes: string;
  /**
   * Status termina, npr. "Scheduled", "Completed", "Cancelled".
   */
  status: string;
}

/**
 * Model podataka o novom pacijentu.
 */
export interface NewPatientDto {
  /**
   * Broj kartona – opcionalan, ukoliko nije prosleđen, može se generisati na backend-u.
   */
  cardNumber?: string;
  /**
   * Ime pacijenta.
   */
  firstName: string;
  /**
   * Prezime pacijenta.
   */
  lastName: string;
  /**
   * JMBG pacijenta.
   */
  jmbg: string;
  /**
   * Datum rođenja u ISO formatu (npr. "1990-05-15T00:00:00Z").
   */
  dateOfBirth: string;
  /**
   * Email adresa pacijenta.
   */
  email: string;
  /**
   * Broj telefona.
   */
  phone: string;
  /**
   * Adresa pacijenta.
   */
  address: string;
  /**
   * Informacije o alergijama.
   */
  allergies: string;
  /**
   * Informacije o medicinskim uslovima.
   */
  medicalConditions: string;
  /**
   * Opšte napomene vezane za pacijenta.
   */
  generalNotes: string;
}

/**
 * Model zahteva za kreiranje termina.
 * Sadrži podatke o terminu, kao i opcione podatke za novog pacijenta.
 */
export interface AppointmentCreateRequest {
  /**
   * Podaci o terminu.
   */
  appointmentDto: AppointmentDto;
  /**
   * Opcioni podatak – informacije o novom pacijentu.
   * Ukoliko se radi o postojećem pacijentu, ovo polje treba da bude null ili izostavljeno.
   */
  newPatientDto?: NewPatientDto | null;
}
export interface PatientDto {
  patientId: number;
  cardNumber: string;
  firstName: string;
  lastName: string;
}
