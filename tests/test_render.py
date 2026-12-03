from datetime import datetime

from celery.schedules import crontab

from app.core.config import Settings


async def test_files_in_database(client, user, monkeypatch):
    from app.core import files
    from app.core.config import settings
    from app.db.session import SessionLocal
    from app.models import StoredFile

    monkeypatch.setattr(settings, "files_in_db", True)
    headers, _ = user
    png = b"\x89PNG\r\n\x1a\n" + b"1" * 100
    r = await client.post("/api/auth/profile/avatar/", headers=headers, files={"avatar": ("a.png", png, "image/png")})
    name = r.json()["avatar"].removeprefix("/media/")
    assert not (files.MEDIA_ROOT / name).exists()
    async with SessionLocal() as db:
        stored = await db.get(StoredFile, f"media/{name}")
    assert stored.data == png
    response = await files.file_response(files.MEDIA_ROOT, name, "missing")
    assert response.body == png and response.media_type == "image/png"
    await client.delete("/api/auth/profile/avatar/", headers=headers)
    async with SessionLocal() as db:
        assert await db.get(StoredFile, f"media/{name}") is None


def test_neon_database_url():
    url = Settings(database_url="postgresql://u:p@ep-x.neon.tech/neondb?sslmode=require&channel_binding=require").database_url
    assert url == "postgresql+asyncpg://u:p@ep-x.neon.tech/neondb?ssl=require"
    assert Settings(database_url="sqlite+aiosqlite:///x.db").database_url == "sqlite+aiosqlite:///x.db"


def test_scheduler_due():
    from app.services.scheduler import due

    monday_8_10 = datetime(2026, 12, 7, 8, 10)
    assert due(crontab(hour="8,11,15", minute=10), monday_8_10)
    assert not due(crontab(hour="8,11,15", minute=11), monday_8_10)
    assert not due(crontab(hour=8, minute=10, day_of_week=0), monday_8_10)
    assert due(crontab(hour=8, minute=10, day_of_week=0), datetime(2026, 12, 6, 8, 10))
