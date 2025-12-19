
export type Role = 'driver' | 'admin';

export interface User {
  id: string;
  name: string;
  role: Role;
  cpf?: string; // Driver password
  truckPlate?: string;
  trailerPlate?: string;
  refrigerationBrand?: string;
}

export interface CompanySettings {
  name: string;
  logo: string | null;
  address: string;
  phone: string;
  email?: string;
}

export interface FuelRecord {
  id: string;
  driverId: string;
  driverName: string;
  truckPlate: string;
  trailerPlate: string;
  refrigerationBrand: string;
  date: string;
  odometer: number;
  liters: number;
  value: number;
  hourMeter: number; // For refrigeration calculation
  dashboardPhoto: string;
  horimetroPhoto: string;
  receiptPhoto: string;
  photoTime: string;
  // Metrics calculated relative to previous record
  initialKm: number;
  finalKm: number;
  initialHours: number;
  finalHours: number;
  truckBrand: string; // Used for UI consistency
}
