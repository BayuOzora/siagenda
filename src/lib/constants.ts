import { Pejabat, UserProfile } from '@/types';

export const PROFILE: UserProfile = {
  name: 'Reviansyah',
  role: 'Mahasiswa Magang',
  initials: 'RV',
  color: '#4E9EE0',
};

export const PEJABAT: Pejabat[] = [
  { id: 'EF', name: 'Efrimeiriza, S.STP., M.Si', role: 'Pejabat', color: '#2563EB' },
  { id: 'MS', name: 'Muniroh Susilawati, SE, M.Si', role: 'Pejabat', color: '#059669' },
  { id: 'LS', name: 'Leli Salman Al Farisi, M.Si', role: 'Pejabat', color: '#DC2626' },
  { id: 'EW', name: 'Eko Wulandaru, SE, M.AP', role: 'Pejabat', color: '#7C3AED' },
  { id: 'PB', name: 'Drs. Paskalis Baylon Meja', role: 'Pejabat', color: '#EA580C' },
];

export const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export const TYPE_MAP = {
  penting: { label: 'Rapat', badge: 'badge-penting', cls: 'penting' },
  biasa: { label: 'Narasumber', badge: 'badge-biasa', cls: 'biasa' },
  konsultasi: { label: 'Konsultasi', badge: 'badge-konsultasi', cls: 'konsultasi' },
  kunjungan: { label: 'Kunjungan / Eksternal', badge: 'badge-kunjungan', cls: 'kunjungan' },
};

export const STATUS_MAP = {
  proses: { label: 'Proses', badge: '' },
  disetujui: { label: 'Disetujui', badge: 'badge-disetujui' },
  ditolak: { label: 'Ditolak', badge: 'badge-ditolak' },
};

export const JENIS_COLOR: Record<string, string> = {
  penting: '#C0392B',
  biasa: '#4E9EE0',
  konsultasi: '#F59E0B',
  kunjungan: '#1A7A4A',
};
