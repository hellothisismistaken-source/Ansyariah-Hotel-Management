
export enum UserRole {
  OWNER = 'OWNER',
  EMPLOYEE = 'EMPLOYEE'
}

export interface User {
  id: string;
  name: string;
  pin: string;
  role: UserRole;
  isActive?: boolean;
}

export enum RoomType {
  STANDARD = 'Standar',
  DELUXE = 'Deluxe',
  SUITE = 'Suite',
  FAMILY = 'Keluarga'
}

export interface OtherChargesSettings {
  earlyCheckIn: number;
  lateCheckOut: number;
  extraBed: number;
  extraPax: number;
}

export interface Room {
  id: number;
  number: string;
  type: RoomType | string;
  minPax: number;
  pricePerNight: number;
  status: 'TERSEDIA' | 'TERISI' | 'KOTOR' | 'PERBAIKAN';
}

export enum BookingStatus {
  UPCOMING = 'MENDATANG',
  STAYING = 'MENGINAP',
  COMPLETED = 'SELESAI',
  CANCELLED = 'DIBATALKAN'
}

export enum PaymentStatus {
  PAID = 'LUNAS',
  PAY_AT_HOTEL = 'BAYAR_DI_HOTEL',
  NOT_PAID = 'BELUM_LUNAS',
  CUSTOM = 'KUSTOM'
}

export enum PaymentMethod {
  CASH = 'TUNAI',
  BANK_TRANSFER = 'TRANSFER_BANK'
}

export interface PaymentRecord {
  amount: number;
  status: PaymentStatus;
  method: PaymentMethod;
  reason?: string;
  timestamp: string;
  proofImage?: string; // Base64 image
}

export interface Booking {
  id: string;
  guestName: string;
  guestPhone: string;
  vehiclePlate: string;
  roomId: number;
  checkIn: string;
  checkOut: string;
  status: BookingStatus;
  basePrice: number;
  discount: number;
  extraCharges: {
    hasEarlyCheckIn: boolean;
    hasLateCheckOut: boolean;
    extraBedCount: number;
    extraPaxCount: number;
    // Manual overrides or calculated values at time of booking
    earlyCheckInPrice: number;
    lateCheckOutPrice: number;
    extraBedPrice: number;
    extraPaxPrice: number;
  };
  payments: PaymentRecord[];
  createdBy: string;
  lastEditedBy: string;
  handledBy: string; 
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
  date: string;
  description: string;
}
