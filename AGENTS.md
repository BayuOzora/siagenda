# SiAgenda - Next.js + Supabase + UploadThing

## Tech Stack
- **Framework**: Next.js 16 (App Router) + TypeScript
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth (email/password)
- **File Upload**: UploadThing
- **Styling**: TailwindCSS v4
- **Icons**: lucide-react

## Commands
- `npm run dev` - Start dev server
- `npm run build` - Build for production
- `npm run start` - Start production server

## Env Variables
Copy `.env.local.example` to `.env.local` and fill in:
- `NEXT_PUBLIC_SUPABASE_URL` - from Supabase project settings
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - from Supabase project settings
- `UPLOADTHING_SECRET` - from UploadThing dashboard
- `UPLOADTHING_APP_ID` - from UploadThing dashboard

## Database
Run `supabase-setup.sql` in Supabase SQL Editor to create the `agendas` table with seed data.

To set up Supabase locally:
1. Install Supabase CLI
2. Run `npx supabase init`
3. Run `npx supabase start` (requires Docker)
4. Run `npx supabase db push`
5. Copy the local URL and anon key to `.env.local`

## Auth
Login uses email/password. Username is converted to email via `{username}@siagenda.local` convention.

## Project Structure
```
src/
├── app/
│   ├── api/uploadthing/   # UploadThing route handler
│   ├── dashboard/         # Main dashboard (client component)
│   ├── login/             # Login page (client component)
│   ├── globals.css        # TailwindCSS + custom styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Root page (redirects based on auth)
├── components/
│   ├── header.tsx          # App header + toast
│   ├── sidebar.tsx         # Sidebar + mini calendar
│   ├── stats-bar.tsx       # Stats bar
│   ├── agenda-list.tsx     # Agenda card list
│   ├── detail-panel.tsx    # Agenda detail side panel
│   ├── agenda-modal.tsx    # Create/edit agenda modal
│   └── confirm-dialog.tsx  # Delete confirmation dialog
├── lib/
│   ├── constants.ts        # PEJABAT, TYPE_MAP, etc.
│   ├── utils.ts            # Date helpers, formatters
│   ├── uploadthing.ts      # UploadThing client component
│   └── supabase/
│       ├── client.ts       # Browser client
│       ├── server.ts       # Server client
│       └── middleware.ts   # Auth middleware
└── types/
    └── index.ts            # TypeScript types
```
