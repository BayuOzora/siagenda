import { Agenda, ViewType } from "@/types";
import { isMultiDay, fmtDate, shortDate, dayCount, duration, fmtTime } from "@/lib/utils";
import { TYPE_MAP } from "@/lib/constants";
import { MapPin, Users } from "lucide-react";

interface AgendaListProps {
  agendas: Agenda[];
  currentView: ViewType;
  selectedAgenda: string | null;
  onSelect: (id: string | null) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

export function AgendaList({
  agendas,
  currentView,
  selectedAgenda,
  onSelect,
  onEdit,
  onDelete,
  onApprove,
  onReject,
}: AgendaListProps) {
  const todayStr = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`;

  if (agendas.length === 0) {
    const msg =
      currentView === "arsip"
        ? "Belum ada agenda yang diarsipkan."
        : 'Belum ada agenda untuk periode ini.<br>Klik <strong>+ Agenda Baru</strong> untuk menambahkan.';
    return (
      <div className="text-center py-12 text-muted">
        <svg className="w-10 h-10 mx-auto mb-3 opacity-40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/>
        </svg>
        <p className="text-[13px]" dangerouslySetInnerHTML={{ __html: msg }} />
      </div>
    );
  }

  let lastDate = "";
  return (
    <>
      {agendas.map((a) => {
        const t = TYPE_MAP[a.jenis];
        const multi = isMultiDay(a);
        const showDate = a.tanggal !== lastDate;
        if (showDate) lastDate = a.tanggal;

        return (
          <div key={a.id}>
            {showDate && (
              <div className="text-[11px] font-semibold text-muted tracking-wide uppercase py-1 mt-1">
                {fmtDate(a.tanggal)}
                {a.tanggal === todayStr && (
                  <span className="text-blue ml-1">— Hari Ini</span>
                )}
              </div>
            )}
            <div
              className={`bg-white border border-border rounded-xl p-3.5 md:p-4 flex gap-3.5 cursor-pointer transition-all border-l-4 animate-card-in ${
                t.cls === "penting" ? "border-l-[#C0392B]" :
                t.cls === "biasa" ? "border-l-[#4E9EE0]" :
                t.cls === "konsultasi" ? "border-l-[#F59E0B]" :
                "border-l-[#1A7A4A]"
              } ${selectedAgenda === a.id ? "shadow-[0_0_0_2px_#4E9EE0]" : "hover:shadow-md hover:-translate-y-px"}`}
              onClick={() => onSelect(selectedAgenda === a.id ? null : a.id)}
            >
              <div className="text-center min-w-[56px] shrink-0">
                {multi ? (
                  <>
                    <div className="text-sm font-bold">{shortDate(a.tanggal)}</div>
                    <div className="text-[11px] text-muted">{shortDate(a.tanggalSelesai)}</div>
                    <div className="text-[10px] text-muted mt-1 bg-bg rounded px-1 py-0.5">{dayCount(a.tanggal, a.tanggalSelesai)} hari</div>
                  </>
                ) : (
                  <>
                    <div className="text-sm font-bold">{fmtTime(a.mulai)}</div>
                    <div className="text-[11px] text-muted">{fmtTime(a.selesai)}</div>
                    <div className="text-[10px] text-muted mt-1 bg-bg rounded px-1 py-0.5">{duration(a.mulai, a.selesai)}</div>
                  </>
                )}
              </div>
              <div className="w-px bg-border shrink-0" />
              <div className="flex-1 min-w-0">
                <div className={`badge-${a.jenis === "penting" ? "penting" : a.jenis === "biasa" ? "biasa" : a.jenis === "konsultasi" ? "konsultasi" : "kunjungan"} inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full mb-1.5`}>
                  ● {t.label}
                </div>
                {multi && <div className="badge-multihari inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full mb-1.5 ml-1">Multi-Hari</div>}
                <div className="text-sm font-semibold leading-tight mb-1.5">{a.nama}</div>
                {a.nomorSurat && <div className="text-[11px] text-muted mb-1">No. Surat: {a.nomorSurat}</div>}
                <div className="flex flex-col gap-0.5">
                  {a.lokasi && (
                    <div className="text-[11.5px] text-muted flex items-center gap-1.5">
                      <MapPin size={13} className="shrink-0 opacity-70" />
                      {a.lokasi}
                    </div>
                  )}
                  {a.peserta?.length > 0 && (
                    <div className="text-[11.5px] text-muted flex items-center gap-1.5">
                      <Users size={13} className="shrink-0 opacity-70" />
                      {a.peserta.slice(0, 2).join(", ")}
                      {a.peserta.length > 2 && ` +${a.peserta.length - 2} lainnya`}
                    </div>
                  )}
                </div>
              </div>
              <div className={`grid grid-cols-2 md:flex md:flex-col gap-1.5 shrink-0`}>
                {a.status === "proses" && (
                  <>
                    <button
                      className="px-2 py-1.5 md:py-1 rounded-lg text-[10px] font-semibold cursor-pointer whitespace-nowrap bg-green-lt text-green border-none hover:bg-green hover:text-white transition-all"
                      onClick={(e) => { e.stopPropagation(); onApprove(a.id); }}
                    >
                      ✓ Setujui
                    </button>
                    <button
                      className="px-2 py-1.5 md:py-1 rounded-lg text-[10px] font-semibold cursor-pointer whitespace-nowrap bg-red-lt text-red border-none hover:bg-red hover:text-white transition-all"
                      onClick={(e) => { e.stopPropagation(); onReject(a.id); }}
                    >
                      ✕ Tolak
                    </button>
                  </>
                )}
                <button
                  className="min-w-0 h-9 px-2 rounded-lg border border-border bg-white cursor-pointer text-[10px] font-semibold text-muted flex items-center justify-center hover:border-blue hover:text-blue hover:bg-blue-lt transition-all"
                  onClick={(e) => { e.stopPropagation(); onEdit(a.id); }}
                >
                  Ubah
                </button>
                <button
                  className="min-w-0 h-9 px-2 rounded-lg border border-border bg-white cursor-pointer text-[10px] font-semibold text-muted flex items-center justify-center hover:border-red hover:text-red hover:bg-red-lt transition-all"
                  onClick={(e) => { e.stopPropagation(); onDelete(a.id); }}
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}
