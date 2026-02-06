
import { Room, RoomType, User, UserRole } from './types';

export const INITIAL_USERS: User[] = [
  { id: '1', name: 'Admin Pemilik', pin: '0000', role: UserRole.OWNER },
  { id: '2', name: 'Resepsionis Sarah', pin: '1234', role: UserRole.EMPLOYEE },
  { id: '3', name: 'Concierge David', pin: '5678', role: UserRole.EMPLOYEE },
];

export const INITIAL_ROOMS: Room[] = Array.from({ length: 16 }, (_, i) => ({
  id: i + 1,
  number: (i + 1).toString(), // Mengubah dari 101+i menjadi 1+i
  type: i < 8 ? RoomType.STANDARD : i < 12 ? RoomType.DELUXE : i < 14 ? RoomType.SUITE : RoomType.FAMILY,
  minPax: 1,
  pricePerNight: i < 8 ? 250000 : i < 12 ? 450000 : i < 14 ? 750000 : 1000000,
  status: 'TERSEDIA'
}));

export const THEME_COLORS = {
  primary: 'indigo-600',
  secondary: 'slate-800',
  accent: 'emerald-500',
};
