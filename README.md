# CaseDiary

An offline-first Progressive Web App that replaces the paper diary lawyers use to track cases, hearings, documents, and notes. Everything is stored locally in the browser with IndexedDB — nothing is ever uploaded to a server.

## Tech stack

- **Next.js 14** (App Router) + **React 18** + **TypeScript**
- **Tailwind CSS** + **shadcn/ui**-style components (hand-rolled, no external registry dependency)
- **Dexie.js** for IndexedDB storage
- **React Hook Form** + **Zod** for form validation
- **next-pwa** for offline support, installability, and the service worker
- **JSZip** for bulk document downloads

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app works fully offline after the first load — try switching off your network and reloading.

To test the installable PWA and service worker, build and run in production mode (next-pwa is disabled in dev):

```bash
npm run build
npm run start
```

Then look for the "Install" prompt in your browser's address bar, or use "Add to Home Screen" on mobile.

## Project structure

```
app/                     Routes (App Router)
  page.tsx               Dashboard
  cases/page.tsx         Case list
  cases/new/page.tsx     New case form
  cases/[id]/page.tsx    Case details (info, notes, documents, activity tabs)
  storage/page.tsx       Storage manager (usage, backup, wipe)
  settings/page.tsx      Appearance & app info

components/
  ui/                    Reusable primitives (button, input, dialog, etc.)
  layout/                Sidebar, header, app shell, theme provider, global search
  cases/                 Case form and case list
  documents/             Upload widget and document list
  notes/                 Notes panel
  dashboard/             Dashboard cards
  shared/                Status badges, file icons, empty states, activity feed

lib/
  db/schema.ts           Dexie database & table schema
  types/                 Shared TypeScript types
  repositories/          Service layer — ALL data access goes through here
  hooks/                 Reactive React hooks (built on dexie-react-hooks liveQuery)
  validation/            Zod schemas
  utils/                 Formatting & misc helpers
```

## Architecture notes

- **Repository layer**: every read/write to IndexedDB goes through `lib/repositories/*`. Components and hooks never touch `db` directly for writes. This keeps a clean seam for adding cloud sync later — you'd swap or wrap the repository implementations without touching UI code.
- **Reactive data**: `lib/hooks/*` wrap Dexie's `useLiveQuery` so the UI updates instantly whenever the underlying data changes (e.g. uploading a document immediately updates the dashboard and storage page).
- **Soft deletes for cases**: deleting a case sets `isDeleted` rather than removing the row outright, so document history isn't silently orphaned. Documents are removed via "Clear deleted files" on the Storage page.
- **Backups**: exporting bundles cases, notes, documents (base64-encoded), activity log, and settings into one JSON file. Importing replaces all local data after an explicit confirmation.

## Browser support

Requires a modern browser with IndexedDB and the Storage API (Chrome, Edge, Firefox, Safari 15.4+). Storage estimates use `navigator.storage.estimate()` where available and fall back gracefully otherwise.
