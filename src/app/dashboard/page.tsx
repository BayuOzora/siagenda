"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Agenda, ViewType } from "@/types";
import { getTodayStr, isAgendaOnDate, getWeekRange, fmtTime } from "@/lib/utils";
import { Header, Toast, ToastRef } from "@/components/header";
import { Sidebar } from "@/components/sidebar";
import { AgendaList } from "@/components/agenda-list";
import { DetailPanel } from "@/components/detail-panel";
import { AgendaModal } from "@/components/agenda-modal";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { StatsBar } from "@/components/stats-bar";
import {
  getAgendas,
  addAgenda,
  updateAgenda,
  deleteAgenda,
  isSupabaseConfigured,
} from "@/lib/mock-data";

export default function DashboardPage() {
  const router = useRouter();
  const toastRef = useRef<ToastRef>(null);
  const isLocal = !isSupabaseConfigured();
  const supabase = isLocal ? null : createClient();

  const [agendas, setAgendas] = useState<Agenda[]>([]);
  const [currentView, setCurrentView] = useState<ViewType>("mingguan");
  const [selectedAgenda, setSelectedAgenda] = useState<string | null>(null);
  const [activePejabat, setActivePejabat] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [calYear, setCalYear] = useState(new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(new Date().getMonth());
  const [dateFilter, setDateFilter] = useState<string | null>(null);

  useEffect(() => {
    if (isLocal) {
      setAgendas(getAgendas());
      return;
    }
    const checkAuth = async () => {
      const { data: { user } } = await supabase!.auth.getUser();
      if (!user) router.push("/login");
    };
    checkAuth();
  }, [isLocal, router, supabase]);

  useEffect(() => {
    if (isLocal) return;
    const channel = supabase!
      .channel("agendas")
      .on("postgres_changes",
        { event: "*", schema: "public", table: "agendas" },
        () => { fetchAgendas(); }
      )
      .subscribe();
    fetchAgendas();
    return () => { supabase!.removeChannel(channel); };
  }, []);

  const fetchAgendas = useCallback(async () => {
    if (isLocal) { setAgendas(getAgendas()); return; }
    const { data } = await supabase!
      .from("agendas")
      .select("*")
      .order("tanggal", { ascending: true })
      .order("mulai", { ascending: true });
    if (data) setAgendas(data);
  }, [isLocal, supabase]);

  const getFiltered = useCallback((): Agenda[] => {
    let list = [...agendas];
    if (activePejabat) list = list.filter((a) => a.pejabat === activePejabat);

    if (dateFilter) {
      list = list.filter((a) => isAgendaOnDate(a, dateFilter) && a.status === "proses");
    } else if (currentView === "arsip") {
      list = list.filter((a) => a.status === "disetujui" || a.status === "ditolak");
    } else {
      list = list.filter((a) => a.status === "proses");
      const today = getTodayStr();
      if (currentView === "harian") list = list.filter((a) => isAgendaOnDate(a, today));
      else if (currentView === "mingguan") {
        const { start, end } = getWeekRange();
        list = list.filter(
          (a) => a.tanggal <= end && (a.tanggalSelesai || a.tanggal) >= start
        );
      }
    }
    return list;
  }, [agendas, activePejabat, currentView, dateFilter]);

  const selectedAgendaData = agendas.find((a) => a.id === selectedAgenda) || null;

  const handleViewChange = (v: ViewType) => {
    setCurrentView(v);
    setDateFilter(null);
    setSelectedAgenda(null);
  };

  const handleSave = () => {
    fetchAgendas();
    setModalOpen(false);
    setEditingId(null);
  };

  const handleApproveReject = async (id: string, status: "disetujui" | "ditolak") => {
    if (isLocal) {
      updateAgenda(id, { status });
    } else {
      await supabase!.from("agendas").update({ status }).eq("id", id);
    }
    if (selectedAgenda === id) setSelectedAgenda(null);
    const msg = status === "disetujui" ? "Agenda disetujui dan dipindahkan ke Arsip." : "Agenda ditolak dan dipindahkan ke Arsip.";
    toastRef.current?.show(msg, status === "disetujui" ? "success" : "");
    fetchAgendas();
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    if (isLocal) {
      deleteAgenda(deleteId);
    } else {
      const { error } = await supabase!.from("agendas").delete().eq("id", deleteId);
      if (error) return;
    }
    toastRef.current?.show("Agenda berhasil dihapus.", "");
    if (selectedAgenda === deleteId) setSelectedAgenda(null);
    fetchAgendas();
    setConfirmOpen(false);
    setDeleteId(null);
  };

  const handleLogout = async () => {
    if (isLocal) {
      router.push("/login");
      return;
    }
    await supabase!.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-bg">
      <Header
        logoText="SiAgenda"
        logoSub="Kementerian Dalam Negeri"
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        onLogout={handleLogout}
      />

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        agendas={agendas}
        activePejabat={activePejabat}
        onPejabatChange={setActivePejabat}
        currentView={currentView}
        onViewChange={handleViewChange}
        selectedDate={selectedDate}
        onDateSelect={(ds) => {
          setSelectedDate(ds);
          setDateFilter(ds);
          const [y, m] = ds.split("-");
          setCalYear(parseInt(y));
          setCalMonth(parseInt(m) - 1);
        }}
        calYear={calYear}
        calMonth={calMonth}
        onChangeCal={(dir: number) => {
          let newMonth = calMonth + dir;
          let newYear = calYear;
          if (newMonth < 0) { newMonth = 11; newYear--; }
          else if (newMonth > 11) { newMonth = 0; newYear++; }
          setCalMonth(newMonth);
          setCalYear(newYear);
        }}
        onJumpToday={() => {
          const t = new Date();
          setCalYear(t.getFullYear());
          setCalMonth(t.getMonth());
          setSelectedDate(getTodayStr());
          setDateFilter(null);
          setCurrentView("harian");
        }}
      />

      <div className="ml-0 lg:ml-[250px] pt-14 flex flex-col h-[calc(100vh-56px)]">
        <StatsBar
          agendas={getFiltered()}
          currentView={currentView}
          activePejabat={activePejabat}
          onClearPejabat={() => setActivePejabat(null)}
          dateFilter={dateFilter}
          onClearDateFilter={() => setDateFilter(null)}
        />

        <div className="flex items-center gap-2 flex-wrap px-4 md:px-5 py-3 bg-white border-b border-border shrink-0">
          <div className="flex bg-bg rounded-lg p-0.5 gap-0.5 shrink-0">
            {(["harian", "mingguan", "semua"] as const).map((v) => (
              <button
                key={v}
                className={`px-3 py-1.5 md:px-3.5 text-xs font-medium border-none rounded-[7px] cursor-pointer whitespace-nowrap transition-all ${
                  !dateFilter && currentView === v
                    ? "bg-white text-blue font-semibold shadow-sm"
                    : "bg-transparent text-muted hover:text-text"
                }`}
                onClick={() => handleViewChange(v)}
              >
                {v === "harian" ? "Hari Ini" : v === "mingguan" ? "Mingguan" : "Semua"}
              </button>
            ))}
          </div>
          <div className="flex-1 min-w-0" />
          <button
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer border border-border bg-white text-text hover:border-blue hover:text-blue transition-all shrink-0"
            onClick={exportCSV}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-[15px] h-[15px]">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/>
            </svg>
            <span className="hidden sm:inline">Ekspor</span>
          </button>
          <button
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer bg-blue text-white shadow-[0_2px_8px_rgba(78,158,224,.3)] hover:bg-blue-dk hover:shadow-[0_4px_14px_rgba(78,158,224,.4)] hover:-translate-y-px transition-all shrink-0"
            onClick={() => { setEditingId(null); setModalOpen(true); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-[15px] h-[15px]">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            <span className="hidden sm:inline">Agenda Baru</span>
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden min-h-0">
          <div className="flex-1 overflow-y-auto px-4 md:px-5 py-4 flex flex-col gap-2.5 min-w-0">
            <AgendaList
              agendas={getFiltered()}
              currentView={currentView}
              selectedAgenda={selectedAgenda}
              onSelect={setSelectedAgenda}
              onEdit={(id) => { setEditingId(id); setModalOpen(true); }}
              onDelete={(id) => { setDeleteId(id); setConfirmOpen(true); }}
              onApprove={(id) => handleApproveReject(id, "disetujui")}
              onReject={(id) => handleApproveReject(id, "ditolak")}
            />
          </div>

          <DetailPanel
            agenda={selectedAgendaData}
            onClose={() => setSelectedAgenda(null)}
            onEdit={(id) => { setEditingId(id); setModalOpen(true); }}
            onDelete={(id) => { setDeleteId(id); setConfirmOpen(true); }}
            onApprove={(id) => handleApproveReject(id, "disetujui")}
            onReject={(id) => handleApproveReject(id, "ditolak")}
            onPdfUpdate={fetchAgendas}
            toastRef={toastRef}
          />
        </div>
      </div>

      <AgendaModal
        isOpen={modalOpen}
        editingId={editingId}
        agendas={agendas}
        selectedDate={selectedDate}
        onClose={() => { setModalOpen(false); setEditingId(null); }}
        onSaved={handleSave}
        toastRef={toastRef}
      />

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => { setConfirmOpen(false); setDeleteId(null); }}
        onConfirm={handleDeleteConfirm}
      />

      <Toast toastRef={toastRef} />
    </div>
  );

  function exportCSV() {
    const list = getFiltered();
    const lines = ["Tanggal,Waktu,Nama Agenda,Jenis,Lokasi,Peserta,Pejabat"];
    list.forEach((a) => {
      const ds = `${a.tanggal} ${fmtTime(a.mulai)}-${fmtTime(a.selesai)}`;
      lines.push(`"${ds}","${fmtTime(a.mulai)}-${fmtTime(a.selesai)}","${a.nama}","${a.jenis}","${a.lokasi}","${a.peserta?.join("; ")}","${a.pejabat}"`);
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "siagenda_export.csv";
    link.click();
    toastRef.current?.show("Data berhasil diekspor!", "success");
  }
}
