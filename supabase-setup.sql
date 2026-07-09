-- SiAgenda - Supabase Database Setup
-- Run this SQL in your Supabase SQL Editor to create the agendas table
-- Note: This will drop existing 'agendas' table first

DROP TABLE IF EXISTS agendas;

CREATE TABLE agendas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nama TEXT NOT NULL,
  tanggal DATE NOT NULL,
  "nomorSurat" TEXT DEFAULT '',
  "tanggalSelesai" DATE NOT NULL,
  mulai TIME NOT NULL DEFAULT '00:00',
  selesai TIME NOT NULL DEFAULT '23:59',
  jenis TEXT NOT NULL CHECK (jenis IN ('penting', 'biasa', 'konsultasi', 'kunjungan')),
  lokasi TEXT DEFAULT '',
  peserta TEXT[] DEFAULT '{}',
  pejabat TEXT NOT NULL,
  catatan TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'proses' CHECK (status IN ('proses', 'disetujui', 'ditolak')),
  "pdfUrl" TEXT,
  "pdfName" TEXT,
  "pdfSize" BIGINT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE agendas ENABLE ROW LEVEL SECURITY;

-- Allow all operations for authenticated users
CREATE POLICY "Allow all for authenticated users" ON agendas
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Seed data
INSERT INTO agendas (nama, "nomorSurat", tanggal, "tanggalSelesai", mulai, selesai, jenis, lokasi, peserta, pejabat, catatan, status) VALUES
  ('Rapat koordinasi kebijakan daerah', '800/001/Sekre', CURRENT_DATE, CURRENT_DATE, '09:00', '11:00', 'penting', 'Ruang Rapat Utama Lt. 3', '{Dirjen Otda, Kepala Biro}', 'Efrimeiriza, S.STP., M.Si', 'Agenda rutin bulanan koordinasi kebijakan.', 'proses'),
  ('Sinkronisasi data kependudukan nasional', '', CURRENT_DATE, CURRENT_DATE, '13:00', '14:30', 'biasa', 'Aula Bhinneka Tunggal Ika', '{Tim Dukcapil, Kasubag IT}', 'Efrimeiriza, S.STP., M.Si', '', 'proses'),
  ('Kunjungan delegasi Pemda Sulawesi Tengah', '', CURRENT_DATE, CURRENT_DATE + 1, '00:00', '23:59', 'kunjungan', 'Lobi Utama Gedung A', '{Gubernur Sulteng, Kepala Dinas}', 'Muniroh Susilawati, SE, M.Si', 'Kunjungan kerja resmi selama 2 hari.', 'proses'),
  ('Rapat Evaluasi Program APBD', '900/045/APBD', CURRENT_DATE + 1, CURRENT_DATE + 1, '08:30', '10:00', 'penting', 'Ruang Rapat Kecil Lt. 2', '{Kabag Anggaran, Tim Pengawas}', 'Leli Salman Al Farisi, M.Si', '', 'proses'),
  ('Sosialisasi Peraturan Daerah Terbaru', '', CURRENT_DATE + 2, CURRENT_DATE + 2, '10:00', '12:00', 'biasa', 'Aula Bhinneka Tunggal Ika', '{Staf Hukum, Divisi Sosialisasi}', 'Eko Wulandaru, SE, M.AP', '', 'proses'),
  ('Rapat Pembahasan Anggaran Tahunan', '100/001/Anggaran', CURRENT_DATE, CURRENT_DATE, '08:00', '09:00', 'penting', 'Ruang Rapat Lt. 4', '{Tim Anggaran}', 'Drs. Paskalis Baylon Meja', 'Rapat telah selesai dilaksanakan.', 'disetujui');
