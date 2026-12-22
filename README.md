# MediExplain — Step 1 & 2 (Upload UI + Upload API)

Only the upload flow is implemented: select a report → preview → click "Upload Report" →
backend stores it in `backend/uploads/` → frontend shows "Report uploaded successfully."

## Folder structure

```
mediexplain/
├── backend/
│   ├── controllers/
│   │   └── reportController.js
│   ├── middleware/
│   │   └── uploadMiddleware.js
│   ├── routes/
│   │   └── reportRoutes.js
│   ├── uploads/            (uploaded files are saved here)
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── FileUpload.jsx
    │   │   └── Navbar.jsx
    │   ├── pages/
    │   │   └── UploadReport.jsx
    │   ├── services/
    │   │   └── reportService.js
    │   ├── App.css
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env.example
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## Backend — install & run

```bash
cd backend
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm start
```

Runs on http://localhost:5000 — open it in the browser to see a health message.

`.env`:

```
PORT=5000
CLIENT_URL=http://localhost:5173
```

## Frontend — install & run

```bash
cd frontend
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev
```

Runs on http://localhost:5173

`.env`:

```
VITE_API_URL=http://localhost:5000
```

Keep both terminals running at the same time.

## How to test

1. Start the backend, then the frontend.
2. Open http://localhost:5173
3. Click the upload box (or drag a file onto it) and pick a PDF or image.
4. Check that the name, type and size appear, and that "Remove" clears it.
5. Click **Upload Report** → you should see "Report uploaded successfully."
6. Confirm a new file appeared in `backend/uploads/` with a unique name.

Test the error cases too:

- Click **Upload Report** with nothing selected → "Please select a medical report."
- Pick a `.txt` or `.docx` file → "Unsupported file type..."
- Pick a file over 10 MB → "File size must be less than 10 MB."
- Stop the backend and upload → "Upload failed. Please try again."

You can also test the API directly:

```bash
curl -F "file=@sample.pdf" http://localhost:5000/api/reports/upload
```

## Common errors and fixes

| Error | Cause | Fix |
|---|---|---|
| `Network Error` in the browser console | Backend not running, or wrong URL | Start the backend; check `VITE_API_URL` in `frontend/.env` |
| CORS policy blocked the request | Frontend origin not allowed | Set `CLIENT_URL` in `backend/.env` to your Vite URL (e.g. `http://localhost:5173`) and restart |
| `undefined` API URL | Vite env vars must start with `VITE_` | Use `VITE_API_URL`, and restart `npm run dev` after editing `.env` |
| `MulterError: Unexpected field` | Form field name mismatch | Field must be exactly `file` on both sides |
| `ENOENT: no such file or directory .../uploads` | Missing folder | `server.js` creates it automatically; otherwise create `backend/uploads` manually |
| `EADDRINUSE: port 5000` | Port already used | Change `PORT` in `backend/.env` and `VITE_API_URL` to match |
| File larger than 10 MB returns 400 | Working as intended | Use a smaller file |

## Update: Authentication UI (frontend only)

Install the new dependency once: `cd frontend && npm install` (adds react-router-dom).

- Created: `src/pages/Auth.jsx`, `src/pages/Auth.css`
- Modified: `src/main.jsx` (BrowserRouter), `src/App.jsx` (routes `/` and `/auth`), `src/components/Navbar.jsx` (Home/Profile links), `package.json`
- Upload code/API unchanged.

Test: run the frontend, click **Profile** → /auth. Submit empty forms, try a bad email, mismatched passwords on Sign Up, and switch using the tabs or the "Sign Up"/"Login" links. No real login yet (MongoDB + JWT come later).
