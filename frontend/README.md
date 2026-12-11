# SeizureShield frontend

The React app has one HTML entry, `index.html`. Edit page components in `src/pages/` and register their URL, title, and access requirements in `src/App.jsx`. Shared components live in `src/components/`, and the app imports its stylesheet from `css/styles.css`.

## Development

From this directory, using Node.js 20.19+ or 22.12+, run:

```powershell
npm ci
npm run dev
```

Open the URL Vite prints (normally `http://localhost:5173`). Start FastAPI on `127.0.0.1:8000` for login and data requests. Vite forwards `/api` to it.

## Serve the built app with FastAPI

With frontend dependencies installed, run `npm run build` in this directory. Vite writes the production app to `dist/`, which Git ignores. Build before starting FastAPI on a fresh checkout. From the backend directory, run:

```powershell
.\venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Open `http://localhost:8000/`. Direct links such as `/dashboard.html` and `/patient-detail.html?id=…` load the same React entry. Rebuild after editing the frontend to update the version served on port 8000.
