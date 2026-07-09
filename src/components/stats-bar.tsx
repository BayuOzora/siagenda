import { Agenda, ViewType } from "@/types";
import { fmtDate } from "@/lib/utils";

interface StatsBarProps {
  agendas: Agenda[];
  currentView: ViewType;
  activePejabat: string | null;
  onClearPejabat: () => void;
  dateFilter: string | null;
  onClearDateFilter: () => void;
}

export function StatsBar({ agendas, currentView, activePejabat, onClearPejabat, dateFilter, onClearDateFilter }: StatsBarProps) {
  const label = dateFilter
    ? fmtDate(dateFilter)
    : currentView === "harian"
    ? "Hari Ini"
    : currentView === "mingguan"
    ? "Minggu Ini"
    : currentView === "arsip"
    ? "Arsip"
    : "Semua";

  if (currentView === "arsip") {
    return (
      <div className="bg-white border-b border-border px-4 md:px-5 py-2.5 flex items-center gap-3 md:gap-6 flex-wrap" style={{ margin: 0 }}>
        <span className="text-xs font-medium text-muted flex items-center gap-1.5 whitespace-nowrap">
          {label}
          {dateFilter && <span className="text-blue text-[10px]">(filter tanggal)</span>}
        </span>
        <div className="w-px h-7 bg-border hidden sm:block" />
        <StatItem color="#1A7A4A" count={agendas.filter((a) => a.status === "disetujui").length} label="Disetujui" />
        <div className="w-px h-7 bg-border hidden sm:block" />
        <StatItem color="#C0392B" count={agendas.filter((a) => a.status === "ditolak").length} label="Ditolak" />
        {dateFilter && <DateFilterBadge onClear={onClearDateFilter} />}
        {activePejabat && <ActiveFilter name={activePejabat} onClear={onClearPejabat} />}
      </div>
    );
  }

  return (
    <div className="bg-white border-b border-border px-4 md:px-5 py-2.5 flex items-center gap-3 md:gap-6 flex-wrap" style={{ margin: 0 }}>
      <span className="text-xs font-medium text-muted flex items-center gap-1.5 whitespace-nowrap">
        {label}
        {dateFilter && <span className="text-blue text-[10px]">(filter tanggal)</span>}
      </span>
      <div className="w-px h-7 bg-border hidden sm:block" />
      <StatItem color="#C0392B" count={agendas.filter((a) => a.jenis === "penting").length} label="Rapat" />
      <div className="w-px h-7 bg-border hidden sm:block" />
      <StatItem color="#4E9EE0" count={agendas.filter((a) => a.jenis === "biasa").length} label="Narasumber" />
      <div className="w-px h-7 bg-border hidden sm:block" />
      <StatItem color="#F59E0B" count={agendas.filter((a) => a.jenis === "konsultasi").length} label="Konsultasi" />
      <div className="w-px h-7 bg-border hidden sm:block" />
      <StatItem color="#1A7A4A" count={agendas.filter((a) => a.jenis === "kunjungan").length} label="Kunjungan" />
      {dateFilter && <DateFilterBadge onClear={onClearDateFilter} />}
      {activePejabat && <ActiveFilter name={activePejabat} onClear={onClearPejabat} />}
    </div>
  );
}

function StatItem({ color, count, label }: { color: string; count: number; label: string }) {
  return (
    <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: color }} />
      <strong className="text-xl font-bold">{count}</strong>
      <span className="text-[11px] text-muted">{label}</span>
    </div>
  );
}

function DateFilterBadge({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex items-center gap-2 text-xs text-blue">
      Filter tanggal
      <button className="border-none bg-none cursor-pointer text-red text-xs" onClick={onClear}>✕ Hapus</button>
    </div>
  );
}

function ActiveFilter({ name, onClear }: { name: string; onClear: () => void }) {
  return (
    <div className="ml-auto flex items-center gap-2 text-xs text-muted">
      Filter: <strong>{name}</strong>
      <button className="border-none bg-none cursor-pointer text-red text-xs" onClick={onClear}>✕ Hapus</button>
    </div>
  );
}
