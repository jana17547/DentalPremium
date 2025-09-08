// src/models/EquipmentMaintenanceDto.ts

export interface EquipmentMaintenanceDto {
  // maintenanceId je opciono prilikom kreiranja (backend ga generiše)
  maintenanceId?: number;

  // inventoryId je obavezan i povezuje ovaj zapis sa stavkom inventara
  inventoryId: number;

  // serviceDate treba biti u ISO formatu (npr. "2025-03-24T22:10:41.106Z")
  serviceDate: string;

  // nextServiceDate je opciono, takođe kao ISO string
  nextServiceDate?: string;

  // dodatne napomene, ako ih ima
  notes?: string;

  // createdAt je opcionalno, jer se obično generiše na backendu
  createdAt?: string;
}
