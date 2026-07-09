"use client";

import { useRef, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { PROFILE } from "@/lib/constants";
import { ChevronDown, LogOut } from "lucide-react";

export interface ToastRef {
  show: (msg: string, type?: string) => void;
}

export function Toast({ toastRef }: { toastRef?: React.MutableRefObject<ToastRef | null> }) {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [type, setType] = useState("");
  const timer = useRef<NodeJS.Timeout>(undefined);

  const show = useCallback((msg: string, t = "") => {
    if (timer.current) clearTimeout(timer.current);
    setMessage(msg);
    setType(t);
    setVisible(true);
    timer.current = setTimeout(() => setVisible(false), 3000);
  }, []);

  if (toastRef) {
    toastRef.current = { show };
  }

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-lg text-sm font-medium shadow-lg max-w-[calc(100vw-48px)] animate-fade-in ${
        type === "success"
          ? "bg-green text-white"
          : type === "error"
          ? "bg-red text-white"
          : "bg-[#1A1D2E] text-white"
      } ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-20 pointer-events-none"}`}
    >
      {message}
    </div>
  );
}

export function Header({ logoText, logoSub, onToggleSidebar, onLogout }: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 h-14 bg-blue text-white flex items-center px-4 gap-3 z-50 shadow-md">
      <button
        className="lg:hidden w-11 h-11 flex items-center justify-center rounded-lg hover:bg-white/15 cursor-pointer bg-none border-none text-white"
        onClick={onToggleSidebar}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
          <path d="M3 6h18M3 12h18M3 18h18"/>
        </svg>
      </button>

      <img src="/logo-garuda.png" alt="Logo Kemendagri" className="h-8 w-auto shrink-0 hidden md:block" />

      <div className="leading-tight">
        <strong className="font-heading text-base font-bold block leading-tight">{logoText}</strong>
        <span className="text-[10px] opacity-75 block leading-tight">{logoSub}</span>
      </div>

      <div className="flex-1" />

      <div className="relative">
        <button
          className="flex items-center gap-2 bg-white/15 rounded-full min-h-[44px] py-1.5 pl-[6px] pr-2.5 cursor-pointer hover:bg-white/25 transition-colors border-none text-white"
          onClick={() => setDropdownOpen(!dropdownOpen)}
        >
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
            style={{ background: PROFILE.color }}
          >
            {PROFILE.initials}
          </div>
          <span className="text-[11px] font-medium whitespace-nowrap hidden md:inline">{PROFILE.name}</span>
          <ChevronDown size={12} className={`transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
        </button>

        {dropdownOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
            <div className="absolute top-full right-0 mt-2.5 bg-white border border-border rounded-xl shadow-lg min-w-[210px] overflow-hidden z-50">
              <div className="px-4 py-3.5 border-b border-border">
                <strong className="text-[13px] font-semibold block text-text">{PROFILE.name}</strong>
                <span className="text-[11px] text-muted">{PROFILE.role}</span>
              </div>
              <button
                className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-red w-full hover:bg-bg transition-colors cursor-pointer border-none"
                onClick={onLogout}
              >
                <LogOut size={15} className="text-red" />
                Keluar
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}

interface HeaderProps {
  logoText: string;
  logoSub: string;
  onToggleSidebar: () => void;
  onLogout: () => void;
}
