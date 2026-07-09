# Setup SiAgenda

## Prerequisites

- **Node.js** v18+
- **npm** v9+
- **Supabase** account (free tier: [supabase.com](https://supabase.com))
- **UploadThing** account (free tier: [uploadthing.com](https://uploadthing.com))

---

## 1. Clone & Install

```bash
git clone <repo-url>
cd sssgenda
npm install
```

---

## 2. Supabase Setup

### 2.1 Create Project
1. Buka [supabase.com](https://supabase.com) → **New project**
2. Isi:
   - **Name**: `siagenda`
   - **Database Password**: simpan
   - **Region**: Singapore

### 2.2 Get Credentials
1. Buka **Project Settings** → **API**
2. Copy **Project URL** dan **anon public key**

### 2.3 Run Database SQL
1. Buka **SQL Editor**
2. Copy paste isi file `supabase-setup.sql`
3. Klik **Run**

### 2.4 Create User
1. Buka **Authentication** → **Users** → **Add User**
2. Email: `admin@siagenda.local`
3. Password: `admin123`

---

## 3. UploadThing Setup

1. Buka [uploadthing.com](https://uploadthing.com) → **Create app**
2. **App name**: `siagenda`
3. Buka **Dashboard** → **API Keys**
4. Copy **token** (base64 encoded)

---

## 4. Environment Variables

```bash
cp .env.local.example .env.local
```

Isi `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
UPLOADTHING_TOKEN=your-uploadthing-token
```

---

## 5. Run Locally

```bash
npm run dev
```

Buka `http://localhost:3000`, login dengan `admin` / `admin123`.
