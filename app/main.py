import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException as StarletteHTTPException
from app.admin import setup_admin
from app.core.config import BASE_DIR, MEDIA_ROOT, settings
from app.core.files import file_response
from app.core.i18n import LanguageMiddleware
from app.core.errors import ApiError, api_error_handler, http_error_handler, validation_error_handler
from app.routers import (
    assistant, auth, brigades, course, documents, feedback, flights, housing, jobs, market, money, parcels, places, push, questions, rates, scams, support, telegram, translations, ws,
)
from app.services.live import hub
from app.services import course as course_content
from app.core.security import warm_up
from anyio import to_thread

@asynccontextmanager
async def lifespan(app: FastAPI):
    listener = asyncio.create_task(hub.listen()) if settings.redis_url else None
    scheduler = asyncio.create_task(run_scheduler()) if settings.run_scheduler else None
    await to_thread.run_sync(course_content.warm_up)
    await to_thread.run_sync(warm_up)
    yield
    for task in (listener, scheduler):
        if task:
            task.cancel()


async def run_scheduler():
    from app.services.scheduler import run_forever

    await run_forever()


app = FastAPI(
    title=settings.app_title,
    description="API for Tajik migrants in Russia: documents and deadlines, patent prices, guides, real jobs, Tajik shops, housing listings and the rouble to somoni rate",
    version="1.0",
    docs_url="/swagger/",
    redoc_url="/redoc/",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

app.add_middleware(LanguageMiddleware)

if settings.cors_origins:
    app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_credentials=True,
                       allow_methods=["*"], allow_headers=["*"])

app.add_exception_handler(ApiError, api_error_handler)
app.add_exception_handler(RequestValidationError, validation_error_handler)
app.add_exception_handler(StarletteHTTPException, http_error_handler)

for module in (auth, documents, jobs, housing, flights, places, market, rates, course, support, feedback, assistant, telegram,
               translations, scams, questions, parcels, brigades, push, money, ws):
    app.include_router(module.router)
app.include_router(course.drive_router)

MEDIA_ROOT.mkdir(exist_ok=True)
if settings.files_in_db:
    @app.get("/media/{name:path}", include_in_schema=False)
    async def media_file(name: str):
        return await file_response(MEDIA_ROOT, name, "File not found.", {"Cache-Control": "public, max-age=604800"})
else:
    app.mount("/media", StaticFiles(directory=MEDIA_ROOT), name="media")
setup_admin(app)

SITE_DIR = BASE_DIR / "frontend" / "dist"
MOBILE_DIR = BASE_DIR / "mobile" / "build" / "web"
NO_CACHE = {"Cache-Control": "no-cache"}
API_PREFIXES = {"api", "admin", "swagger", "redoc", "media", "ws"}

if settings.serve_frontend and SITE_DIR.is_dir():
    if MOBILE_DIR.is_dir():
        @app.get("/app", include_in_schema=False)
        async def mobile_app():
            return RedirectResponse("/app/", 301)

        app.mount("/app", StaticFiles(directory=MOBILE_DIR, html=True), name="mobile")
    app.mount("/assets", StaticFiles(directory=SITE_DIR / "assets"), name="assets")

    @app.get("/{name:path}", include_in_schema=False)
    async def site_file(name: str):
        if name.split("/")[0] in API_PREFIXES:
            raise ApiError("Страница не найдена.", 404)
        path = (SITE_DIR / name).resolve()
        if name and path.is_relative_to(SITE_DIR) and path.is_file():
            return FileResponse(path, headers=NO_CACHE if name == "sw.js" else None)
        return FileResponse(SITE_DIR / "index.html", headers=NO_CACHE)
