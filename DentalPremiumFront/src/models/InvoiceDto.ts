// src/models/InvoiceDto.ts

export interface InvoiceDto {
  // Opcioni ID – backend ga generiše, pa je prilikom kreiranja opcioni
  invoiceId?: number;

  // ID pacijenta na koji se račun odnosi
  patientId: number;

  // Opcioni ID pregleda, ako je račun vezan za određeni pregled
  appointmentId?: number;

  // Opcioni ID doktora, ako je potrebno
  doctorId?: number;

  // Datum izdavanja računa kao ISO string (npr. "2025-09-20")
  issueDate: string;

  // Opcioni datum dospeća računa kao ISO string
  dueDate?: string;

  // Ukupan iznos računa
  totalAmount: number;

  // Opcioni dodatni podaci ili napomene
  notes?: string;

  // Opcioni podaci o vremenu kreiranja i ažuriranja, generisani na backendu
  createdAt?: string;
  updatedAt?: string;
}
