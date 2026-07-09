"use client";

import { useEffect, useState } from "react";
import { Agenda } from "@/types";
import { PEJABAT } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured, addAgenda, updateAgenda as localUpdate } from "@/lib/mock-data";
import { X } from "lucide-react";
import { ToastRef } from "./header";
import { useUploadThing } from "@/lib/uploadthing";

interface AgendaModalProps {
  isOpen: boolean;
  editingId: string | null;
  agendas: Agenda[];
  selectedDate: string;
  onClose: () => void;
  onSaved: () => void;
  toastRef: React.RefObject<ToastRef | null>;
}

export function AgendaModal({ isOpen, editingId, agendas, selectedDate, onClose, onSaved, toastRef }: AgendaModalProps) {
  const isLocal = !isSupabaseConfigured();
  const supabase = isLocal ? null : createClient();
  const existing = editingId ? agendas.find((a) => a.id === editingId) : null;

  const [nama, setNama] = useState("");
  const [nomorSurat, setNomorSurat] = useState("");
  const [isMulti, setIsMulti] = useState(false);
  const [tanggal, setTanggal] = useState(selectedDate);
  const [tanggalMulai, setTanggalMulai] = useState("");
  const [tanggalSelesai, setTanggalSelesai] = useState("");
  const [jenis, setJenis] = useState("biasa");
  const [mulaiJam, setMulaiJam] = useState("09");
  const [mulaiMenit, setMulaiMenit] = useState("00");
  const [selesaiJam, setSelesaiJam] = useState("10");
  const [selesaiMenit, setSelesaiMenit] = useState("00");
  const [lokasi, setLokasi] = useState("");
  const [peserta, setPeserta] = useState("");
  const [pejabatValue, setPejabatValue] = useState(PEJABAT[0].name);
  const [catatan, setCatatan] = useState("");
  const [saving, setSaving] = useState(false);
  const [pejabatDdOpen, setPejabatDdOpen] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfName, setPdfName] = useState<string | null>(null);
  const [pdfSize, setPdfSize] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const { startUpload } = useUploadThing("pdfUploader");

  useEffect(() => {
    if (!isOpen) return;
    if (existing) {
      setNama(existing.nama);
      setNomorSurat(existing.nomorSurat || "");
      const multi = !!(existing.tanggalSelesai && existing.tanggalSelesai !== existing.tanggal);
      setIsMulti(multi);
      if (multi) {
        setTanggalMulai(existing.tanggal);
        setTanggalSelesai(existing.tanggalSelesai);
        setTanggal("");
      } else {
        setTanggal(existing.tanggal);
        setTanggalMulai("");
        setTanggalSelesai("");
      }
      const [mh, mm] = (existing.mulai || "09:00").split(":");
      const [sh, sm] = (existing.selesai || "10:00").split(":");
      setMulaiJam(mh);
      setMulaiMenit(mm);
      setSelesaiJam(sh);
      setSelesaiMenit(sm);
      setJenis(existing.jenis);
      setLokasi(existing.lokasi);
      setPeserta(existing.peserta?.join(", ") || "");
      setPejabatValue(existing.pejabat);
      setCatatan(existing.catatan);
      setPdfUrl(existing.pdfUrl);
      setPdfName(existing.pdfName);
      setPdfSize(existing.pdfSize);
    } else {
      setNama("");
      setNomorSurat("");
      setIsMulti(false);
      setTanggal(selectedDate);
      setTanggalMulai("");
      setTanggalSelesai("");
      setMulaiJam("09");
      setMulaiMenit("00");
      setSelesaiJam("10");
      setSelesaiMenit("00");
      setJenis("biasa");
      setLokasi("");
      setPeserta("");
      setPejabatValue(PEJABAT[0].name);
      setCatatan("");
      setPdfUrl(null);
      setPdfName(null);
      setPdfSize(null);
    }
  }, [isOpen, editingId, existing, selectedDate]);

  const handleSave = async () => {
    if (!nama.trim() || (!isMulti && !tanggal) || (isMulti && (!tanggalMulai || !tanggalSelesai))) {
      toastRef.current?.show("Harap isi semua field wajib.", "error");
      return;
    }

    if (isMulti && tanggalSelesai < tanggalMulai) {
      toastRef.current?.show("Tanggal selesai harus setelah atau sama dengan tanggal mulai.", "error");
      return;
    }

    if (!isMulti) {
      const mulai = `${mulaiJam}:${mulaiMenit}`;
      const selesai = `${selesaiJam}:${selesaiMenit}`;
      if (mulai >= selesai) {
        toastRef.current?.show("Waktu selesai harus setelah waktu mulai.", "error");
        return;
      }
    }

    setSaving(true);
    const agendaData = {
      nama: nama.trim(),
      nomorSurat: nomorSurat.trim(),
      tanggal: isMulti ? tanggalMulai : tanggal,
      tanggalSelesai: isMulti ? tanggalSelesai : tanggal,
      mulai: isMulti ? "00:00" : `${mulaiJam}:${mulaiMenit}`,
      selesai: isMulti ? "23:59" : `${selesaiJam}:${selesaiMenit}`,
      jenis: jenis as Agenda["jenis"],
      lokasi: lokasi.trim(),
      peserta: peserta.split(",").map((s) => s.trim()).filter(Boolean),
      pejabat: pejabatValue,
      catatan: catatan.trim(),
      status: existing?.status || "proses",
      pdfUrl: pdfUrl || null,
      pdfName: pdfName || null,
      pdfSize: pdfSize || null,
    } as any;

    if (isLocal) {
      if (editingId) {
        localUpdate(editingId, agendaData);
      } else {
        addAgenda(agendaData as Omit<Agenda, "id">);
      }
      await new Promise((r) => setTimeout(r, 100));
    } else {
      const { error } = editingId
        ? await supabase!.from("agendas").update(agendaData).eq("id", editingId)
        : await supabase!.from("agendas").insert([agendaData]);
      if (error) {
        toastRef.current?.show("Gagal menyimpan agenda: " + error.message, "error");
        setSaving(false);
        return;
      }
    }

    setSaving(false);
    toastRef.current?.show(editingId ? "Agenda berhasil diperbarui!" : "Agenda berhasil ditambahkan!", "success");
    onSaved();
  };

  const handleModalPdfUpload = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/pdf";
    input.onchange = (e) => handleModalPdfSelect(e as unknown as React.ChangeEvent<HTMLInputElement>);
    input.click();
  };

  const handleModalPdfSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      toastRef.current?.show("File harus berformat PDF.", "error");
      return;
    }

    setUploading(true);

    if (isLocal) {
      const reader = new FileReader();
      reader.onload = () => {
        setPdfUrl(reader.result as string);
        setPdfName(file.name);
        setPdfSize(file.size);
        setUploading(false);
      };
      reader.onerror = () => { toastRef.current?.show("Gagal membaca file PDF.", "error"); setUploading(false); };
      reader.readAsDataURL(file);
    } else {
      try {
        const res = await startUpload([file]);
        if (res?.[0]?.url) {
          setPdfUrl(res[0].url);
          setPdfName(file.name);
          setPdfSize(file.size);
        }
      } catch {
        toastRef.current?.show("Gagal mengunggah PDF.", "error");
      }
      setUploading(false);
    }
    e.target.value = "";
  };

  if (!isOpen) return null;

  const jamOptions = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
  const menitOptions = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0"));

  return (
    <div className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-5" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-white rounded-xl w-full max-w-[540px] max-h-[calc(100vh-40px)] shadow-xl overflow-hidden flex flex-col">
        <div className="px-5 py-4.5 border-b border-border flex items-center justify-between shrink-0">
          <h2 className="text-base font-bold font-heading">{editingId ? "Edit Agenda" : "Tambah Agenda Baru"}</h2>
          <button className="w-9 h-9 rounded-lg border border-border bg-none cursor-pointer text-muted flex items-center justify-center hover:bg-red-lt hover:border-red hover:text-red transition-all" onClick={onClose}>
            <X size={14} />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-3.5 overflow-y-auto flex-1 min-h-0">
          <FormGroup label="Nama Agenda *">
            <input
              type="text"
              placeholder="Contoh: Rapat koordinasi kebijakan daerah"
              className="w-full px-3 py-2.5 border border-border rounded-lg text-[13px] outline-none focus:border-blue focus:shadow-[0_0_0_3px_rgba(78,158,224,.15)]"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
            />
          </FormGroup>

          <FormGroup label="Nomor Surat">
            <input
              type="text"
              placeholder="Contoh: 800/001/Sekre"
              className="w-full px-3 py-2.5 border border-border rounded-lg text-[13px] outline-none focus:border-blue focus:shadow-[0_0_0_3px_rgba(78,158,224,.15)]"
              value={nomorSurat}
              onChange={(e) => setNomorSurat(e.target.value)}
            />
          </FormGroup>

          <label className="flex items-center gap-2.5 cursor-pointer py-1">
            <input
              type="checkbox"
              className="sr-only"
              checked={isMulti}
              onChange={() => setIsMulti(!isMulti)}
            />
            <span className={`w-[38px] h-[22px] rounded-full relative shrink-0 transition-colors ${isMulti ? "bg-blue" : "bg-border"}`}>
              <span className={`absolute top-[2px] left-[2px] w-[18px] h-[18px] bg-white rounded-full shadow-sm transition-transform ${isMulti ? "translate-x-4" : ""}`} />
            </span>
            <span className="text-xs font-semibold">Rapat berlangsung lebih dari 1 hari (multi-hari)</span>
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {!isMulti ? (
              <FormGroup label="Tanggal *">
                <input
                  type="date"
                  className="w-full px-3 py-2.5 border border-border rounded-lg text-[13px] outline-none focus:border-blue focus:shadow-[0_0_0_3px_rgba(78,158,224,.15)]"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                />
              </FormGroup>
            ) : (
              <>
                <FormGroup label="Tanggal Mulai *">
                  <input
                    type="date"
                    className="w-full px-3 py-2.5 border border-border rounded-lg text-[13px] outline-none focus:border-blue focus:shadow-[0_0_0_3px_rgba(78,158,224,.15)]"
                    value={tanggalMulai}
                    onChange={(e) => setTanggalMulai(e.target.value)}
                  />
                </FormGroup>
                <FormGroup label="Tanggal Selesai *">
                  <input
                    type="date"
                    className="w-full px-3 py-2.5 border border-border rounded-lg text-[13px] outline-none focus:border-blue focus:shadow-[0_0_0_3px_rgba(78,158,224,.15)]"
                    value={tanggalSelesai}
                    onChange={(e) => setTanggalSelesai(e.target.value)}
                  />
                </FormGroup>
              </>
            )}
            <FormGroup label="Jenis">
              <select
                className="w-full px-3 py-2.5 border border-border rounded-lg text-[13px] outline-none focus:border-blue focus:shadow-[0_0_0_3px_rgba(78,158,224,.15)] bg-white"
                value={jenis}
                onChange={(e) => setJenis(e.target.value)}
              >
                <option value="penting">Rapat</option>
                <option value="biasa">Narasumber</option>
                <option value="konsultasi">Konsultasi</option>
                <option value="kunjungan">Kunjungan / Eksternal</option>
              </select>
            </FormGroup>
          </div>

          {!isMulti && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              <FormGroup label="Mulai *">
                <div className="flex items-center gap-0.5 border border-border rounded-lg px-2.5 py-0 bg-white focus-within:border-blue focus-within:shadow-[0_0_0_3px_rgba(78,158,224,.15)]">
                  <select className="border-none bg-none px-0.5 py-2.5 text-[13px] outline-none cursor-pointer" value={mulaiJam} onChange={(e) => setMulaiJam(e.target.value)}>
                    {jamOptions.map((h) => <option key={h} value={h}>{h}</option>)}
                  </select>
                  <span className="text-muted font-semibold">:</span>
                  <select className="border-none bg-none px-0.5 py-2.5 text-[13px] outline-none cursor-pointer" value={mulaiMenit} onChange={(e) => setMulaiMenit(e.target.value)}>
                    {menitOptions.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
              </FormGroup>
              <FormGroup label="Selesai *">
                <div className="flex items-center gap-0.5 border border-border rounded-lg px-2.5 py-0 bg-white focus-within:border-blue focus-within:shadow-[0_0_0_3px_rgba(78,158,224,.15)]">
                  <select className="border-none bg-none px-0.5 py-2.5 text-[13px] outline-none cursor-pointer" value={selesaiJam} onChange={(e) => setSelesaiJam(e.target.value)}>
                    {jamOptions.map((h) => <option key={h} value={h}>{h}</option>)}
                  </select>
                  <span className="text-muted font-semibold">:</span>
                  <select className="border-none bg-none px-0.5 py-2.5 text-[13px] outline-none cursor-pointer" value={selesaiMenit} onChange={(e) => setSelesaiMenit(e.target.value)}>
                    {menitOptions.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
              </FormGroup>
            </div>
          )}

          {isMulti && (
            <p className="text-[11px] text-blue bg-blue-lt px-3 py-2 rounded-lg -mt-2">
              Rapat ini akan berlangsung sepanjang hari selama rentang tanggal di atas.
            </p>
          )}

          <FormGroup label="Lokasi">
            <input
              type="text"
              placeholder="Contoh: Ruang Rapat Utama Lt. 3"
              className="w-full px-3 py-2.5 border border-border rounded-lg text-[13px] outline-none focus:border-blue focus:shadow-[0_0_0_3px_rgba(78,158,224,.15)]"
              value={lokasi}
              onChange={(e) => setLokasi(e.target.value)}
            />
          </FormGroup>

          <FormGroup label="Peserta">
            <input
              type="text"
              placeholder="Pisahkan dengan koma"
              className="w-full px-3 py-2.5 border border-border rounded-lg text-[13px] outline-none focus:border-blue focus:shadow-[0_0_0_3px_rgba(78,158,224,.15)]"
              value={peserta}
              onChange={(e) => setPeserta(e.target.value)}
            />
          </FormGroup>

          <FormGroup label="Pejabat">
            <div className="relative">
              <button
                className="w-full flex items-center justify-between gap-2 px-3 py-2.5 border border-border rounded-lg bg-white text-xs font-medium text-text cursor-pointer hover:border-blue transition-all"
                onClick={() => setPejabatDdOpen(!pejabatDdOpen)}
              >
                <span className="flex items-center gap-2 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">
                  {(() => {
                    const active = PEJABAT.find((p) => p.name === pejabatValue) || PEJABAT[0];
                    return (
                      <>
                        <span className="w-5 h-5 rounded-lg shrink-0 flex items-center justify-center text-[8px] font-bold text-white" style={{ background: active.color }}>{active.id}</span>
                        {active.name}
                      </>
                    );
                  })()}
                </span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3 h-3 text-muted shrink-0"><path d="m6 9 6 6 6-6"/></svg>
              </button>
              {pejabatDdOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setPejabatDdOpen(false)} />
                  <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-border rounded-xl shadow-lg z-50 max-h-[280px] overflow-y-auto p-1.5">
                    {PEJABAT.map((p) => (
                      <button
                        key={p.id}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors border-none ${pejabatValue === p.name ? "bg-blue-lt" : "hover:bg-blue-lt"}`}
                        onClick={() => { setPejabatValue(p.name); setPejabatDdOpen(false); }}
                      >
                        <div className="w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-[10px] font-bold text-white" style={{ background: p.color }}>{p.id}</div>
                        <div className="flex-1 min-w-0 text-left">
                          <strong className="font-semibold block whitespace-nowrap overflow-hidden text-ellipsis">{p.name}</strong>
                          <span className="text-[10px] text-muted">{p.role}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </FormGroup>

          <FormGroup label="Catatan">
            <textarea
              placeholder="Catatan tambahan…"
              className="w-full px-3 py-2.5 border border-border rounded-lg text-[13px] outline-none focus:border-blue focus:shadow-[0_0_0_3px_rgba(78,158,224,.15)] resize-y min-h-[72px]"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
            />
          </FormGroup>

          <FormGroup label="Dokumen PDF">
            {pdfUrl ? (
              <div className="flex items-center gap-2.5 p-2.5 bg-blue-lt rounded-lg">
                <div className="w-[34px] h-[34px] rounded-lg bg-blue text-white text-[9px] font-extrabold tracking-wide flex items-center justify-center shrink-0">PDF</div>
                <div className="flex-1 min-w-0">
                  <strong className="text-[11.5px] font-semibold block whitespace-nowrap overflow-hidden text-ellipsis">{pdfName}</strong>
                  <span className="text-[10px] text-muted">{pdfSize ? `${(pdfSize / 1024).toFixed(0)} KB` : ""}</span>
                </div>
              </div>
            ) : null}
            <div className="flex gap-2">
              {pdfUrl ? (
                <>
                  <button
                    type="button"
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-lg text-[11px] font-semibold border border-border bg-white text-text hover:border-blue hover:text-blue transition-all cursor-pointer"
                    onClick={() => handleModalPdfUpload()}
                    disabled={uploading}
                  >
                    Ganti File
                  </button>
                  <button
                    type="button"
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-lg text-[11px] font-semibold bg-red-lt text-red border-none hover:bg-red hover:text-white transition-all cursor-pointer"
                    onClick={() => { setPdfUrl(null); setPdfName(null); setPdfSize(null); }}
                  >
                    Hapus
                  </button>
                </>
              ) : (
                <label className="flex-1 block border-2 border-dashed border-border rounded-lg py-4 px-3 text-center cursor-pointer hover:border-blue hover:bg-blue-lt transition-all">
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={handleModalPdfSelect}
                    disabled={uploading}
                  />
                  <p className="text-[11px] text-muted">
                    {uploading ? "Mengunggah..." : "Upload dokumen PDF"}
                    <br /><small>Klik untuk pilih file PDF</small>
                  </p>
                </label>
              )}
            </div>
          </FormGroup>
        </div>

        <div className="px-5 py-3.5 border-t border-border flex justify-end gap-2 shrink-0">
          <button className="px-3.5 py-2.5 rounded-lg text-xs font-semibold border border-border bg-white text-text hover:border-blue hover:text-blue transition-all cursor-pointer" onClick={onClose}>Batal</button>
          <button className="px-3.5 py-2.5 rounded-lg text-xs font-semibold bg-blue text-white shadow-[0_2px_8px_rgba(78,158,224,.3)] hover:bg-blue-dk transition-all cursor-pointer disabled:opacity-50" onClick={handleSave} disabled={saving}>
            {saving ? "Menyimpan..." : "Simpan Agenda"}
          </button>
        </div>
      </div>
    </div>
  );
}

function FormGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold">{label}</label>
      {children}
    </div>
  );
}
