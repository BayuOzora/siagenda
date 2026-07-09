"use client";

import { Agenda } from "@/types";
import { PEJABAT, DAYS, MONTHS, JENIS_COLOR } from "@/lib/constants";
import { isAgendaOnDate } from "@/lib/utils";
import React from "react";
import { Archive, ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  agendas: Agenda[];
  activePejabat: string | null;
  onPejabatChange: (name: string | null) => void;
  currentView: string;
  onViewChange: (v: any) => void;
  selectedDate: string;
  onDateSelect: (ds: string) => void;
  calYear: number;
  calMonth: number;
  onChangeCal: (dir: number) => void;
  onJumpToday: () => void;
}

export function Sidebar({
  isOpen,
  onClose,
  agendas,
  activePejabat,
  onPejabatChange,
  currentView,
  onViewChange,
  selectedDate,
  onDateSelect,
  calYear,
  calMonth,
  onChangeCal,
  onJumpToday,
}: SidebarProps) {
  const first = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const todayStr = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`;

  const calCells: { day: number; ds: string; isOther: boolean }[] = [];
  for (let i = 0; i < first; i++) calCells.push({ day: 0, ds: "", isOther: true });
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    calCells.push({ day: d, ds, isOther: false });
  }
  while (calCells.length % 7 !== 0) calCells.push({ day: 0, ds: "", isOther: true });

  const [pejabatDdOpen, setPejabatDdOpen] = React.useState(false);

  return (
    <>
      {isOpen && <div className="fixed inset-0 top-14 bg-black/45 z-[90] lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed top-14 bottom-0 w-[250px] bg-white border-r border-border shrink-0 p-4 flex flex-col gap-5 overflow-y-auto transition-transform z-[95] ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          <div className="text-[10px] font-semibold text-muted tracking-wide uppercase px-1">Menu</div>
          <div className="flex flex-col gap-1 mt-2">
            <button
              className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors border-none ${
                currentView === "arsip" ? "bg-blue-lt text-blue" : "text-text hover:bg-bg"
              }`}
              onClick={() => { onViewChange("arsip"); onClose(); }}
            >
              <Archive size={15} className={currentView === "arsip" ? "text-blue" : "text-muted"} />
              Arsip
            </button>
          </div>
        </div>

        {/* Mini Calendar */}
        <div className="bg-white border border-border rounded-xl p-3.5">
          <div className="flex items-center justify-between mb-3">
            <strong className="text-[13px] font-bold font-heading">
              {MONTHS[calMonth]} {calYear}
            </strong>
            <div className="flex items-center gap-1">
              <button
                className="w-9 h-9 border border-border bg-white rounded-[7px] cursor-pointer text-[13px] text-muted flex items-center justify-center hover:bg-blue-lt hover:border-blue hover:text-blue transition-all"
                onClick={() => onChangeCal(-1)}
              >
                <ChevronLeft size={14} />
              </button>
              <button
                className="h-9 px-2.5 text-[10px] font-bold text-blue bg-blue-lt rounded-[7px] border-none cursor-pointer hover:bg-blue hover:text-white transition-all"
                onClick={onJumpToday}
              >
                Hari Ini
              </button>
              <button
                className="w-9 h-9 border border-border bg-white rounded-[7px] cursor-pointer text-[13px] text-muted flex items-center justify-center hover:bg-blue-lt hover:border-blue hover:text-blue transition-all"
                onClick={() => onChangeCal(1)}
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
          <table className="w-full border-separate border-spacing-[2px_3px]">
            <thead>
              <tr>
                {DAYS.map((d) => (
                  <th key={d} className="text-[9.5px] text-muted font-bold text-center pb-1.5 uppercase tracking-wider">
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: Math.ceil(calCells.length / 7) }, (_, row) => (
                <tr key={row}>
                  {calCells.slice(row * 7, row * 7 + 7).map((cell, i) => {
                    if (cell.isOther)
                      return <td key={i} className="text-center text-[11.5px] font-medium text-[#D6DAE4] h-11" />;
                    const isToday = cell.ds === todayStr;
                    const isSel = cell.ds === selectedDate;
                    const dayJenis = [
                      ...new Set(
                        agendas
                          .filter((a) => isAgendaOnDate(a, cell.ds) && a.status === "proses")
                          .map((a) => a.jenis)
                      ),
                    ].slice(0, 3);
                    return (
                      <td
                        key={i}
                        className={`text-center text-[11.5px] font-medium h-11 cursor-pointer rounded-lg transition-all relative ${
                          isToday
                            ? "bg-blue text-white font-bold shadow-[0_3px_8px_rgba(78,158,224,.4)]"
                            : isSel
                            ? "bg-blue-lt text-blue font-bold shadow-[inset_0_0_0_1.5px_#4E9EE0]"
                            : "text-text hover:bg-blue-lt hover:text-blue"
                        }`}
                        onClick={() => onDateSelect(cell.ds)}
                      >
                        {cell.day}
                        {dayJenis.length > 0 && (
                          <div className="absolute bottom-[3px] left-1/2 -translate-x-1/2 flex gap-0.5">
                            {dayJenis.map((j, idx) => (
                              <span
                                key={idx}
                                className="w-[3.5px] h-[3.5px] rounded-full"
                                style={{ background: isToday ? "#fff" : JENIS_COLOR[j] }}
                              />
                            ))}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pejabat Filter */}
        <div>
          <div className="text-[10px] font-semibold text-muted tracking-wide uppercase px-1">Pejabat</div>
          <div className="relative mt-1">
            <button
              className="w-full flex items-center justify-between gap-2 px-3 py-2.5 border border-border rounded-lg bg-white text-xs font-medium text-text cursor-pointer hover:border-blue transition-all"
              onClick={() => setPejabatDdOpen(!pejabatDdOpen)}
            >
              <span className="flex items-center gap-2 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">
                {activePejabat ? (
                  <>
                    <span
                      className="w-5 h-5 rounded-lg shrink-0 flex items-center justify-center text-[8px] font-bold text-white"
                      style={{ background: PEJABAT.find((p) => p.name === activePejabat)?.color }}
                    >
                      {PEJABAT.find((p) => p.name === activePejabat)?.id}
                    </span>
                    {activePejabat}
                  </>
                ) : (
                  "Semua Pejabat"
                )}
              </span>
              <ChevronDown size={12} className="text-muted shrink-0" />
            </button>
            {pejabatDdOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setPejabatDdOpen(false)} />
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-border rounded-xl shadow-lg z-50 max-h-[280px] overflow-y-auto p-1.5">
                  <button
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg text-xs cursor-pointer transition-colors border-none ${
                      !activePejabat ? "bg-blue-lt" : "hover:bg-blue-lt"
                    }`}
                    onClick={() => { onPejabatChange(null); setPejabatDdOpen(false); }}
                  >
                    <div className="flex-1 min-w-0 text-left">
                      <strong className="font-semibold">Semua Pejabat</strong>
                    </div>
                  </button>
                  <div className="h-px bg-border my-1 mx-0.5" />
                  {PEJABAT.map((p) => {
                    const cnt = agendas.filter((a) => a.pejabat === p.name).length;
                    return (
                      <button
                        key={p.id}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg text-xs cursor-pointer transition-colors border-none ${
                          activePejabat === p.name ? "bg-blue-lt" : "hover:bg-blue-lt"
                        }`}
                        onClick={() => { onPejabatChange(p.name); setPejabatDdOpen(false); }}
                      >
                        <div className="w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-[10px] font-bold text-white"
                          style={{ background: p.color }}
                        >
                          {p.id}
                        </div>
                        <div className="flex-1 min-w-0 text-left">
                          <strong className="font-semibold block whitespace-nowrap overflow-hidden text-ellipsis">{p.name}</strong>
                          <span className="text-[10px] text-muted">{p.role}</span>
                        </div>
                        {cnt > 0 && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-red-lt text-red shrink-0">
                            {cnt}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Legend */}
        <div>
          <div className="text-[10px] font-semibold text-muted tracking-wide uppercase px-1">Keterangan</div>
          <div className="flex flex-col gap-2 px-1 mt-1">
            {[
              { color: "var(--color-red)", label: "Rapat" },
              { color: "var(--color-blue)", label: "Narasumber" },
              { color: "var(--color-amber)", label: "Konsultasi" },
              { color: "var(--color-green)", label: "Kunjungan / Eksternal" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-[11px] text-muted">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: item.color }} />
                {item.label}
              </div>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}


