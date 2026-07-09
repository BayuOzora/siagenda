export interface Agenda {
  id: string;
  nama: string;
  nomorSurat: string;
  tanggal: string;
  tanggalSelesai: string;
  mulai: string;
  selesai: string;
  jenis: 'penting' | 'biasa' | 'konsultasi' | 'kunjungan';
  lokasi: string;
  peserta: string[];
  pejabat: string;
  catatan: string;
  status: 'proses' | 'disetujui' | 'ditolak';
  pdfUrl: string | null;
  pdfName: string | null;
  pdfSize: number | null;
  created_at?: string;
}

export interface Pejabat {
  id: string;
  name: string;
  role: string;
  color: string;
}

export type ViewType = 'harian' | 'mingguan' | 'semua' | 'arsip';

export interface UserProfile {
  name: string;
  role: string;
  initials: string;
  color: string;
}
