"""SeizureShield — FastAPI application entry point."""

from contextlib import asynccontextmanager
from pathlib import Path
from app.routes import auth
from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from app.routes import auth, patients
from app.database import connect_to_mongo, close_mongo_connection
from app.routes import auth, patients, analyses
from ml_service.model_loader import load_model

@asynccontextmanager
async def lifespan(app: FastAPI):
    # runs once at startup 
    await connect_to_mongo()
    load_model()          # loads the BiLSTM once, into memory
    yield
    #  runs once at shutdown 
    await close_mongo_connection()


app = FastAPI(
    title="SeizureShield API",
    description="EEG seizure prediction with explainable AI",
    version="1.0.0",
    lifespan=lifespan,
)


@app.get("/api/health")
async def health_check():
    """Quick way to confirm the server is alive."""
    return {"status": "ok", "service": "SeizureShield"}

app.include_router(auth.router)
app.include_router(patients.router)
app.include_router(analyses.router)

FRONTEND_DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"
if (FRONTEND_DIST / "index.html").is_file():
    # The original top-level .html URLs are now client-side React routes.
    @app.api_route("/{page}.html", methods=["GET", "HEAD"], include_in_schema=False)
    async def frontend_page(page: str):
        return FileResponse(FRONTEND_DIST / "index.html")

    app.mount("/", StaticFiles(directory=FRONTEND_DIST, html=True), name="frontend")
else:
    print("Frontend build missing. Run npm run build in frontend/ to serve it here.")
