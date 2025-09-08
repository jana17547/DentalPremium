// src/models/InventoryDto.ts

// Ako već nemate, možete definisati enum za tip inventara:
export enum InventoryItemType {
  Consumable = 0,
  Equipment = 1,
}

export interface InventoryDto {
  // Opcioni ID – backend ga generiše, pa je prilikom kreiranja opcioni
  inventoryId?: number;

  // Naziv stavke inventara
  name: string;

  // Tip inventara – koristi enum InventoryItemType (npr. 0 za potrošni materijal, 1 za opremu)
  itemType: InventoryItemType;

  // Trenutna količina
  quantity: number;

  // Nivo na kome se mora izvršiti narudžbina
  reorderLevel: number;

  // Datum poslednjeg dopunjavanja zaliha, u ISO formatu (opciono)
  lastRestockDate?: string;

  // Opcioni podaci o vremenu kreiranja i ažuriranja, generisani na backendu
  createdAt?: string;
  updatedAt?: string;
}
