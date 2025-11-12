# Secure File Server UI

A Next.js dashboard for interacting with the secure file server backend. The interface includes:

- Folder tree navigation
- File upload and folder creation workflows
- File table with copy URL, delete and move actions
- Storage usage dashboard with refresh control

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Provide the backend URL via `NEXT_PUBLIC_API_BASE_URL` (defaults to `http://localhost:8000`). For example:

   ```bash
   NEXT_PUBLIC_API_BASE_URL="https://your-backend.example.com" npm run dev
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

The application expects the backend to expose the following endpoints:

- `GET /folders/tree` – returns folder hierarchy
- `GET /folders/:id` – returns folder summary (including files)
- `POST /folders` – create folder `{ name, parentId? }`
- `POST /files` – upload file with `file` and `folderId` form-data fields
- `DELETE /files/:id` – delete file
- `POST /files/:id/move` – move file `{ targetFolderId }`
- `GET /stats/storage` – storage statistics

These routes can be adapted to match your backend by adjusting the helpers in [`lib/api.ts`](lib/api.ts).
