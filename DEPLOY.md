# Deploy SiAgenda to Vercel

## Prerequisites

- GitHub repository sudah berisi project ini
- Akun Vercel ([vercel.com](https://vercel.com)) — login dengan GitHub

---

## 1. Push to GitHub

```bash
# Buat repo dulu di github.com, lalu:
git remote add origin https://github.com/{username}/{repo}.git
git push -u origin main
```

---

## 2. Deploy ke Vercel

### 2.1 Via Dashboard
1. Buka [vercel.com](https://vercel.com)
2. Klik **Add New** → **Project**
3. Pilih repository GitHub `siagenda`
4. **Framework Preset**: `Next.js` (otomatis terdeteksi)

### 2.2 Environment Variables
Tambahkan di Vercel (sama seperti `.env.local`):

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://your-project.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `sb_publishable_...` |
| `UPLOADTHING_TOKEN` | `eyJhcGlLZXkiOi...` |

### 2.3 Deploy
Klik **Deploy** — tunggu ~2 menit.

### 2.4 Domain
- Default: `siagenda.vercel.app`
- Bisa tambah custom domain di **Project Settings** → **Domains**

---

## 3. Production Check

Setelah deploy, pastikan:

- [ ] Login berhasil (gunakan user dari Supabase Auth)
- [ ] Agenda list tampil (data dari seed SQL)
- [ ] Filter pejabat berfungsi
- [ ] Mini calendar navigasi OK
- [ ] Tambah/Edit agenda OK
- [ ] Approve/Reject agenda OK
- [ ] Upload PDF via UploadThing OK
- [ ] Ekspor CSV OK
- [ ] Responsive di mobile OK

---

## 4. Update Deployment

Setiap push ke branch `main` akan otomatis redeploy:

```bash
git add .
git commit -m "update fitur"
git push
```

Vercel akan build & deploy otomatis (~1-2 menit).
