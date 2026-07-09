export function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function getTodayStr(): string {
  const today = new Date();
  return `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
}

export function isAgendaOnDate(a: { tanggal: string; tanggalSelesai?: string }, ds: string): boolean {
  const end = a.tanggalSelesai || a.tanggal;
  return ds >= a.tanggal && ds <= end;
}

export function isMultiDay(a: { tanggal: string; tanggalSelesai?: string }): boolean {
  return !!(a.tanggalSelesai && a.tanggalSelesai !== a.tanggal);
}

export function fmtDate(ds: string): string {
  const [y, m, d] = ds.split('-');
  const dn = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const mn = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const dt = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
  return `${dn[dt.getDay()]}, ${parseInt(d)} ${mn[dt.getMonth()]} ${y}`;
}

export function shortDate(ds: string): string {
  const [y, m, d] = ds.split('-');
  const mn = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${parseInt(d)} ${mn[parseInt(m) - 1]}`;
}

export function dayCount(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000) + 1;
}

export function duration(m: string, s: string): string {
  const [mh, mm] = fmtTime(m).split(':').map(Number);
  const [sh, sm] = fmtTime(s).split(':').map(Number);
  const diff = (sh * 60 + sm) - (mh * 60 + mm);
  const h = Math.floor(diff / 60);
  const mn = diff % 60;
  return h > 0 ? (mn > 0 ? `${h}j ${mn}m` : `${h}j`) : `${mn}m`;
}

export function fmtTime(t: string): string {
  return t ? t.split(":").slice(0, 2).join(":") : "";
}

export function formatFileSize(bytes: number | null): string {
  if (!bytes) return '';
  const kb = bytes / 1024;
  return kb < 1024 ? `${kb.toFixed(0)} KB` : `${(kb / 1024).toFixed(1)} MB`;
}

export function getWeekRange(): { start: string; end: string } {
  const today = new Date();
  const d = new Date(today);
  d.setDate(d.getDate() - d.getDay());
  const start = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const d2 = new Date(d);
  d2.setDate(d2.getDate() + 6);
  const end = `${d2.getFullYear()}-${pad(d2.getMonth() + 1)}-${pad(d2.getDate())}`;
  return { start, end };
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
