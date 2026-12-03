import mimetypes
import os
import uuid

import anyio
from fastapi import UploadFile
from fastapi.responses import FileResponse, Response

from app.core.config import MEDIA_ROOT, PRIVATE_MEDIA_ROOT, settings
from app.core.errors import ApiError, FieldError

MAX_FILE_MB = 10
EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".pdf"}


async def save_private(file: UploadFile, folder, field):
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in EXTENSIONS:
        allowed = ", ".join(e.lstrip(".") for e in sorted(EXTENSIONS))
        raise FieldError(field, f"Расширение файлов “{ext.lstrip('.')}” не поддерживается. Разрешенные расширения: {allowed}.")
    data = await file.read(MAX_FILE_MB * 1024 * 1024 + 1)
    if not data:
        raise FieldError(field, "Загруженный файл пуст.")
    if len(data) > MAX_FILE_MB * 1024 * 1024:
        raise FieldError(field, f"The file is too big. The limit is {MAX_FILE_MB} MB.")
    name = f"{folder}/{uuid.uuid4().hex}{ext}"
    await write_file(PRIVATE_MEDIA_ROOT, name, data)
    return name


async def delete_private(name):
    if name:
        await remove_file(PRIVATE_MEDIA_ROOT, name)


def stored_key(root, name):
    return f"{root.name}/{name}"


async def write_file(root, name, data):
    if settings.files_in_db:
        from app.db.session import SessionLocal
        from app.models.files import StoredFile

        async with SessionLocal() as db:
            await db.merge(StoredFile(path=stored_key(root, name), data=data))
            await db.commit()
        return
    path = anyio.Path(root / name)
    await path.parent.mkdir(parents=True, exist_ok=True)
    await path.write_bytes(data)


async def remove_file(root, name):
    if settings.files_in_db:
        from sqlalchemy import delete

        from app.db.session import SessionLocal
        from app.models.files import StoredFile

        async with SessionLocal() as db:
            await db.execute(delete(StoredFile).where(StoredFile.path == stored_key(root, name)))
            await db.commit()
    await anyio.Path(root / name).unlink(missing_ok=True)


async def read_stored(root, name):
    from app.db.session import SessionLocal
    from app.models.files import StoredFile

    async with SessionLocal() as db:
        stored = await db.get(StoredFile, stored_key(root, name))
    return stored.data if stored else None


async def file_response(root, name, not_found, headers=None):
    if name and ".." not in name.split("/"):
        path = root / name
        if await anyio.Path(path).is_file():
            return FileResponse(path, headers=headers)
        if settings.files_in_db:
            data = await read_stored(root, name)
            if data is not None:
                media_type = mimetypes.guess_type(name)[0] or "application/octet-stream"
                return Response(data, media_type=media_type, headers=headers)
    raise ApiError(not_found, 404)


async def private_response(name, not_found, headers=None):
    return await file_response(PRIVATE_MEDIA_ROOT, name, not_found, headers)


MAX_AVATAR_MB = 3
IMAGE_TYPES = {b"\xff\xd8\xff": ".jpg", b"\x89PNG": ".png"}


def image_ext(data):
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return ".webp"
    return next((ext for magic, ext in IMAGE_TYPES.items() if data.startswith(magic)), None)


async def save_image(file: UploadFile, folder, field, max_mb=MAX_AVATAR_MB):
    data = await file.read(max_mb * 1024 * 1024 + 1)
    if not data:
        raise FieldError(field, "Загруженный файл пуст.")
    if len(data) > max_mb * 1024 * 1024:
        raise FieldError(field, f"The photo is too big. The limit is {max_mb} MB.")
    name = await store_image(data, folder)
    if name is None:
        raise FieldError(field, "Upload a photo: JPG, PNG or WEBP.")
    return name


async def store_image(data, folder):
    ext = image_ext(data)
    if ext is None:
        return None
    name = f"{folder}/{uuid.uuid4().hex}{ext}"
    await write_file(MEDIA_ROOT, name, data)
    return name


async def delete_image(name, folder):
    if name and name.startswith(f"{folder}/"):
        await remove_file(MEDIA_ROOT, name)


async def save_avatar(file: UploadFile, field="avatar"):
    return await save_image(file, "avatars", field)


async def delete_avatar(name):
    await delete_image(name, "avatars")
