"use client";

import { useState } from "react";
import { Agenda } from "@/types";
import { TYPE_MAP, STATUS_MAP } from "@/lib/constants";
import { isMultiDay, fmtDate, dayCount, duration, formatFileSize, fmtTime } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured, updateAgenda } from "@/lib/mock-data";
import { X, FileText, Upload } from "lucide-react";
import { ToastRef } from "./header";
import { useUploadThing } from "@/lib/uploadthing";

const PDF_MAX_SIZE = 2 * 1024 * 1024;

interface DetailPanelProps {
  agenda: Agenda | null;
  onClose: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onPdfUpdate: () => void;
  toastRef: React.RefObject<ToastRef | null>;
}

export function DetailPanel({ agenda, onClose, onEdit, onDelete, onApprove, onReject, onPdfUpdate, toastRef }: DetailPanelProps) {
  const [uploading, setUploading] = useState(false);
  const isLocal = !isSupabaseConfigured();
  const supabase = isLocal ? null : createClient();
  const { startUpload } = useUploadThing("pdfUploader");

  if (!agenda) return null;

  const t = TYPE_MAP[agenda.jenis];
  const multi = isMultiDay(agenda);

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      toastRef.current?.show("File harus berformat PDF.", "error");
      return;
    }
    if (file.size > PDF_MAX_SIZE) {
      toastRef.current?.show("Ukuran file maksimal 2MB.", "error");
      return;
    }

    setUploading(true);

    if (isLocal) {
      const reader = new FileReader();
      reader.onload = () => {
        updateAgenda(agenda.id, { pdfUrl: reader.result as string, pdfName: file.name, pdfSize: file.size });
        toastRef.current?.show("Dokumen PDF berhasil dilampirkan.", "success");
        onPdfUpdate();
        setUploading(false);
      };
      reader.onerror = () => { toastRef.current?.show("Gagal membaca file PDF.", "error"); setUploading(false); };
      reader.readAsDataURL(file);
    } else {
      try {
        const res = await startUpload([file]);
        if (res?.[0]?.url) {
          await supabase!.from("agendas").update({ pdfUrl: res[0].url, pdfName: file.name, pdfSize: file.size }).eq("id", agenda.id);
          toastRef.current?.show("Dokumen PDF berhasil diunggah.", "success");
          onPdfUpdate();
        }
      } catch { toastRef.current?.show("Gagal mengunggah PDF.", "error"); }
      setUploading(false);
    }
    e.target.value = "";
  };

  const removePdf = async () => {
    if (isLocal) { updateAgenda(agenda.id, { pdfUrl: null, pdfName: null, pdfSize: null }); }
    else { await supabase!.from("agendas").update({ pdfUrl: null, pdfName: null, pdfSize: null }).eq("id", agenda.id); }
    toastRef.current?.show("Dokumen PDF dihapus.", "");
    onPdfUpdate();
  };

  const s = STATUS_MAP[agenda.status || "proses"];

  const content = (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[10px] font-bold text-red tracking-wide uppercase mb-1">● {t.label.toUpperCase()}</div>
          <div className="text-sm font-bold leading-tight">{agenda.nama}</div>
          {agenda.nomorSurat && <div className="text-[11px] text-muted mt-0.5">No. Surat: {agenda.nomorSurat}</div>}
        </div>
        <button className="w-9 h-9 rounded-lg border border-border bg-none cursor-pointer text-muted flex items-center justify-center shrink-0 hover:bg-red-lt hover:border-red hover:text-red transition-all" onClick={onClose}>
          <X size={14} />
        </button>
      </div>

      <div className="flex gap-1.5 flex-wrap">
        <div className={`${s.badge || ""} inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full`}>● {s.label}</div>
        {multi && <div className="badge-multihari inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full">Multi-Hari</div>}
      </div>

      <div className="text-xs text-muted flex items-center gap-1.5 flex-wrap">
        {multi ? `${fmtDate(agenda.tanggal)} – ${fmtDate(agenda.tanggalSelesai)} (sepanjang hari)` : `${fmtTime(agenda.mulai)} – ${fmtTime(agenda.selesai)}`} &nbsp;|&nbsp; {agenda.lokasi || "—"}
      </div>

      <hr className="border-t border-border" />
      <div className="text-[10px] font-semibold text-muted tracking-wide uppercase">Informasi Agenda</div>
      <div className="grid grid-cols-2 gap-2.5">
        <InfoCell label="Pejabat" value={agenda.pejabat} />
        <InfoCell label="Tanggal" value={multi ? `${fmtDate(agenda.tanggal)} s/d ${fmtDate(agenda.tanggalSelesai)}` : fmtDate(agenda.tanggal)} />
        <InfoCell label="Lokasi" value={agenda.lokasi || "—"} />
        <InfoCell label="Durasi" value={multi ? `${dayCount(agenda.tanggal, agenda.tanggalSelesai)} hari` : duration(agenda.mulai, agenda.selesai)} />
      </div>

      {agenda.peserta?.length > 0 && (
        <>
          <hr className="border-t border-border" />
          <div className="text-[10px] font-semibold text-muted tracking-wide uppercase">Peserta</div>
          <div className="flex flex-wrap gap-1.5">
            {agenda.peserta.map((p: string, i: number) => (
              <span key={i} className="text-[11px] px-2.5 py-1 rounded-full bg-bg border border-border font-medium">{p}</span>
            ))}
          </div>
        </>
      )}

      {agenda.catatan && (
        <>
          <hr className="border-t border-border" />
          <div className="text-[10px] font-semibold text-muted tracking-wide uppercase">Catatan</div>
          <p className="text-xs text-muted leading-relaxed">{agenda.catatan}</p>
        </>
      )}

      <hr className="border-t border-border" />
      <div className="text-[10px] font-semibold text-muted tracking-wide uppercase">Dokumen PDF</div>

      {agenda.pdfUrl ? (
        <>
          <div className="flex items-center gap-2.5 p-2.5 bg-blue-lt rounded-lg">
            <div className="w-[34px] h-[34px] rounded-lg bg-blue text-white text-[9px] font-extrabold tracking-wide flex items-center justify-center shrink-0">PDF</div>
            <div className="flex-1 min-w-0">
              <strong className="text-[11.5px] font-semibold block whitespace-nowrap overflow-hidden text-ellipsis">{agenda.pdfName}</strong>
              <span className="text-[10px] text-muted">{formatFileSize(agenda.pdfSize)}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="flex-1 flex items-center justify-center gap-1 px-3 py-2.5 rounded-lg text-[11px] font-semibold border border-border bg-white text-text hover:border-blue hover:text-blue transition-all" onClick={() => window.open(agenda.pdfUrl!, "_blank")}>
              <FileText size={13} /> Lihat
            </button>
            <button className="flex-1 flex items-center justify-center gap-1 px-3 py-2.5 rounded-lg text-[11px] font-semibold border border-border bg-white text-text hover:border-blue hover:text-blue transition-all" onClick={() => { const a = document.createElement("a"); a.href = agenda.pdfUrl!; a.download = agenda.pdfName || "dokumen.pdf"; a.click(); }}>
              Unduh
            </button>
            <button className="px-3 py-2.5 rounded-lg text-[11px] font-semibold bg-red-lt text-red border-none hover:bg-red hover:text-white transition-all" onClick={removePdf}>Hapus</button>
          </div>
        </>
      ) : (
        <label className="block border-2 border-dashed border-border rounded-lg py-5 px-4 text-center cursor-pointer hover:border-blue hover:bg-blue-lt transition-all">
          <input type="file" accept="application/pdf" className="hidden" onChange={handlePdfUpload} disabled={uploading} />
          <Upload size={26} className="mx-auto mb-2 text-muted" />
          <p className="text-[11px] text-muted">{uploading ? "Mengunggah..." : "Upload dokumen PDF"}<br /><small>Klik untuk pilih file PDF</small></p>
        </label>
      )}

      {agenda.status === "proses" && (
        <div className="flex gap-2 mt-1">
          <button className="flex-1 flex items-center justify-center gap-1 px-3 py-2.5 rounded-lg text-xs font-semibold bg-green-lt text-green border-none hover:bg-green hover:text-white transition-all" onClick={() => onApprove(agenda.id)}>✓ Setujui</button>
          <button className="flex-1 flex items-center justify-center gap-1 px-3 py-2.5 rounded-lg text-xs font-semibold bg-red-lt text-red border-none hover:bg-red hover:text-white transition-all" onClick={() => onReject(agenda.id)}>✕ Tolak</button>
        </div>
      )}

      <div className="flex gap-2 mt-1">
        <button className="flex-1 flex items-center justify-center gap-1 px-3 py-2.5 rounded-lg text-[11px] font-semibold border border-border bg-white text-text hover:border-blue hover:text-blue transition-all" onClick={() => onEdit(agenda.id)}>Edit</button>
        <button className="flex-1 flex items-center justify-center gap-1 px-3 py-2.5 rounded-lg text-[11px] font-semibold bg-red-lt text-red border-none hover:bg-red hover:text-white transition-all" onClick={() => onDelete(agenda.id)}>Hapus</button>
      </div>
    </div>
  );

  return (
    <>
      <div className="w-[320px] xl:w-[320px] md:w-[280px] border-l border-border bg-white overflow-y-auto flex-col gap-4 shrink-0 animate-slide-in-right p-4 md:p-5 hidden md:flex">
        {content}
      </div>
      {agenda && (
        <div className="fixed inset-0 z-50 md:hidden" onClick={onClose}>
          <div className="absolute inset-0 bg-black/40" />
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl max-h-[80vh] overflow-y-auto p-5 animate-slide-in-right" onClick={(e) => e.stopPropagation()}>
            {content}
          </div>
        </div>
      )}
    </>
  );
}

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="text-[10px] text-muted font-medium block mb-0.5">{label}</label>
      <strong className="text-xs font-semibold">{value}</strong>
    </div>
  );
}
