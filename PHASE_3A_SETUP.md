# Phase 3A — Local Admin Dashboard Prototype

## Files in this patch
- `src/App.js` — routes `/admin` to the dashboard while preserving the existing portfolio app.
- `src/components/AdminDashboard.js` — custom dashboard and CRUD/upload interfaces.
- `src/data/portfolioData.js` — reads/writes a local browser-storage override while retaining the original data as fallback.

## Apply
Copy the three `src` files into the root of your existing cloned repository, preserving the folder structure. Commit on `feature/aws-portfolio-cms` after testing.

## Run
```powershell
npm start
```
Open `http://localhost:3000/admin`.

## Prototype limitations
- This is a local-only prototype. It does not authenticate the owner and is NOT safe to expose publicly.
- Changes are stored in this browser's localStorage. They do not sync across browsers/devices and may be cleared by browser data cleanup.
- Image uploads are stored as data URLs in browser storage and limited to 1.5 MB per image. Resume upload is limited to 1.8 MB. Browser storage quota can still be reached.
- Refresh the public portfolio after saving to see locally stored content reflected in the existing components.
- Real authentication, server-side authorization, cloud database, object storage, validation, and publishing workflow are intentionally deferred until the cloud provider decision (AWS vs Azure).
