"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/mock-data";
import { LogIn } from "lucide-react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const isLocal = !isSupabaseConfigured();
  const supabase = isLocal ? null : createClient();

  const handleLogin = async () => {
    if (!username || !password) {
      setError("Username dan password tidak boleh kosong.");
      return;
    }
    setError("");
    setLoading(true);

    if (isLocal) {
      await new Promise((r) => setTimeout(r, 300));
      setLoading(false);
      router.push("/dashboard");
      return;
    }

    const email = username.includes("@") ? username : `${username}@siagenda.local`;
    const { error: authError } = await supabase!.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    if (authError) {
      setError("Username atau password salah.");
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <div
        className="flex-1 flex flex-col justify-center p-6 md:p-[60px] text-white relative overflow-hidden hidden sm:flex"
        style={{
          backgroundImage:
            "linear-gradient(135deg, rgba(30,90,160,.78) 0%, rgba(60,130,200,.72) 50%, rgba(90,170,230,.7) 100%), url('/bg-login.jpeg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="text-[56px] mb-6">🇮🇩</div>
        <h1 className="font-heading text-4xl font-extrabold leading-tight mb-3">
          SiAgenda<br />
          <span className="text-blue-200">Kementerian Dalam Negeri</span>
        </h1>
        <p className="text-sm opacity-80 max-w-[360px] leading-relaxed">
          Platform digital untuk manajemen jadwal dan agenda resmi pejabat
          Kemendagri yang terintegrasi dan mudah digunakan.
        </p>
        <div className="mt-9 flex flex-col gap-3.5">
          {[
            "Kelola agenda rapat & kunjungan pejabat dalam satu platform",
            "Pantau jadwal harian, mingguan, dan bulanan secara real-time",
            "Akses aman dengan sistem autentikasi berlapis",
            "Lampirkan dokumen PDF langsung pada setiap agenda",
          ].map((feat, i) => (
            <div
              key={i}
              className="flex items-center gap-3 text-xs opacity-85"
            >
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center text-base shrink-0">
                ✓
              </div>
              <span>{feat}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="w-full md:w-[460px] max-w-full bg-white flex flex-col justify-center px-6 md:px-10 py-8 md:py-12 shadow-[-20px_0_60px_rgba(0,0,0,.15)]">
        <div className="flex items-center gap-3 mb-9">
          <div className="w-11 h-11 rounded-xl bg-blue flex items-center justify-center font-heading font-extrabold text-sm text-white shrink-0">
            SA
          </div>
          <div>
            <strong className="font-heading text-lg font-bold block">
              SiAgenda
            </strong>
            <span className="text-[11px] text-muted">
              Kementerian Dalam Negeri RI
            </span>
          </div>
        </div>

        <h2 className="text-[22px] font-bold mb-1.5">Selamat Datang</h2>
        <p className="text-[13px] text-muted mb-7">
          Masuk untuk mengakses agenda pejabat Anda
        </p>

        {error && (
          <div className="flex items-center gap-2 bg-red-lt text-red border border-[#F5C6C3] rounded-lg px-3 py-2.5 text-xs font-medium mb-3.5">
            <span>{error}</span>
          </div>
        )}

        {isLocal && (
          <div className="bg-blue-lt text-blue text-xs rounded-lg px-3 py-2 mb-3.5 font-medium">
            Mode lokal — masukkan username & password apapun untuk masuk
          </div>
        )}

        <div className="flex flex-col gap-1.5 mb-3.5">
          <label className="text-xs font-semibold">Username / NIP</label>
          <input
            type="text"
            placeholder="Masukkan username atau NIP"
            className="w-full px-3 py-2.5 border border-border rounded-lg text-[13px] outline-none focus:border-blue focus:shadow-[0_0_0_3px_rgba(26,86,168,.1)]"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          />
        </div>

        <div className="flex flex-col gap-1.5 mb-3.5">
          <label className="text-xs font-semibold">Password</label>
          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              placeholder="Masukkan password"
              className="w-full px-3 py-2.5 pr-[70px] border border-border rounded-lg text-[13px] outline-none focus:border-blue focus:shadow-[0_0_0_3px_rgba(26,86,168,.1)]"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-none border-none cursor-pointer text-[11px] font-semibold text-blue"
              onClick={() => setShowPass(!showPass)}
            >
              {showPass ? "Sembunyi" : "Lihat"}
            </button>
          </div>
        </div>

        <button
          className="w-full py-3 bg-blue text-white border-none rounded-lg text-sm font-bold cursor-pointer flex items-center justify-center gap-2 hover:bg-blue-dk transition-colors disabled:opacity-50"
          onClick={handleLogin}
          disabled={loading}
        >
          <LogIn size={16} />
          {loading ? "Memproses..." : "Masuk"}
        </button>

        <p className="mt-7 text-center text-[11px] text-muted">
          © 2026 Kementerian Dalam Negeri RI · SiAgenda v1.0
        </p>
      </div>
    </div>
  );
}
