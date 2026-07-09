import { Agenda } from "@/types";

const STORAGE_KEY = "siagenda_data";
const TODAY = new Date();
const pad = (n: number) => String(n).padStart(2, "0");
const todayStr = `${TODAY.getFullYear()}-${pad(TODAY.getMonth() + 1)}-${pad(TODAY.getDate())}`;
const d1 = new Date(TODAY);
d1.setDate(d1.getDate() + 1);
const ds1 = `${d1.getFullYear()}-${pad(d1.getMonth() + 1)}-${pad(d1.getDate())}`;
const d2 = new Date(TODAY);
d2.setDate(d2.getDate() + 2);
const ds2 = `${d2.getFullYear()}-${pad(d2.getMonth() + 1)}-${pad(d2.getDate())}`;

const SEED_AGENDAS: Agenda[] = [
  { id: "1", nama: "Rapat koordinasi kebijakan daerah", nomorSurat: "800/001/Sekre", tanggal: todayStr, tanggalSelesai: todayStr, mulai: "09:00", selesai: "11:00", jenis: "penting", lokasi: "Ruang Rapat Utama Lt. 3", peserta: ["Dirjen Otda", "Kepala Biro"], pejabat: "Efrimeiriza, S.STP., M.Si", catatan: "Agenda rutin bulanan koordinasi kebijakan.", status: "proses", pdfUrl: null, pdfName: null, pdfSize: null },
  { id: "2", nama: "Sinkronisasi data kependudukan nasional", nomorSurat: "", tanggal: todayStr, tanggalSelesai: todayStr, mulai: "13:00", selesai: "14:30", jenis: "biasa", lokasi: "Aula Bhinneka Tunggal Ika", peserta: ["Tim Dukcapil", "Kasubag IT"], pejabat: "Efrimeiriza, S.STP., M.Si", catatan: "", status: "proses", pdfUrl: null, pdfName: null, pdfSize: null },
  { id: "3", nama: "Kunjungan delegasi Pemda Sulawesi Tengah", nomorSurat: "", tanggal: todayStr, tanggalSelesai: ds1, mulai: "00:00", selesai: "23:59", jenis: "kunjungan", lokasi: "Lobi Utama Gedung A", peserta: ["Gubernur Sulteng", "Kepala Dinas"], pejabat: "Muniroh Susilawati, SE, M.Si", catatan: "Kunjungan kerja resmi selama 2 hari.", status: "proses", pdfUrl: null, pdfName: null, pdfSize: null },
  { id: "4", nama: "Rapat Evaluasi Program APBD", nomorSurat: "900/045/APBD", tanggal: ds1, tanggalSelesai: ds1, mulai: "08:30", selesai: "10:00", jenis: "penting", lokasi: "Ruang Rapat Kecil Lt. 2", peserta: ["Kabag Anggaran", "Tim Pengawas"], pejabat: "Leli Salman Al Farisi, M.Si", catatan: "", status: "proses", pdfUrl: null, pdfName: null, pdfSize: null },
  { id: "5", nama: "Sosialisasi Peraturan Daerah Terbaru", nomorSurat: "", tanggal: ds2, tanggalSelesai: ds2, mulai: "10:00", selesai: "12:00", jenis: "biasa", lokasi: "Aula Bhinneka Tunggal Ika", peserta: ["Staf Hukum", "Divisi Sosialisasi"], pejabat: "Eko Wulandaru, SE, M.AP", catatan: "", status: "proses", pdfUrl: null, pdfName: null, pdfSize: null },
  { id: "6", nama: "Rapat Pembahasan Anggaran Tahunan", nomorSurat: "100/001/Anggaran", tanggal: todayStr, tanggalSelesai: todayStr, mulai: "08:00", selesai: "09:00", jenis: "penting", lokasi: "Ruang Rapat Lt. 4", peserta: ["Tim Anggaran"], pejabat: "Drs. Paskalis Baylon Meja", catatan: "Rapat telah selesai dilaksanakan.", status: "disetujui", pdfUrl: null, pdfName: null, pdfSize: null },
];

function load(): Agenda[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) return JSON.parse(raw);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_AGENDAS));
  return [...SEED_AGENDAS];
}

function save(agendas: Agenda[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(agendas));
}

let data: Agenda[] | null = null;

function getData(): Agenda[] {
  if (!data) data = load();
  return data;
}

export function getAgendas(): Agenda[] {
  return getData();
}

export function addAgenda(a: Omit<Agenda, "id">): Agenda {
  const d = getData();
  const id = crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const agenda = { ...a, id } as Agenda;
  d.push(agenda);
  save(d);
  return agenda;
}

export function updateAgenda(id: string, updates: Partial<Agenda>): Agenda | null {
  const d = getData();
  const idx = d.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  d[idx] = { ...d[idx], ...updates };
  save(d);
  return d[idx];
}

export function deleteAgenda(id: string): boolean {
  const d = getData();
  const len = d.length;
  const filtered = d.filter((a) => a.id !== id);
  if (filtered.length !== len) {
    data = filtered;
    save(filtered);
    return true;
  }
  return false;
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  return url.length > 0 && !url.includes("placeholder");
}
