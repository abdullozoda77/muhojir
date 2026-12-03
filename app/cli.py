import sys
import argparse
import asyncio
import getpass
import os

from sqlalchemy import select

from app.core.security import hash_password, password_problems
from app.core import files
from app.db.copy_sqlite import copy_database, copy_sqlite_to_postgres
from app.db.session import SessionLocal
from app.models import Job, Place, User
from app.services import telegram
from app.tasks import (
    run_check_flight_watches, run_import_housing, run_import_jobs, run_import_places, run_send_reminders, run_update_rates,
)


async def create_superuser(email, password):
    async with SessionLocal() as db:
        user = await db.scalar(select(User).where(User.email == email))
        if user is None:
            user = User(email=email)
            db.add(user)
        user.password_hash = await hash_password(password)
        user.role, user.is_superuser, user.email_verified, user.is_active = "admin", True, True, True
        await db.commit()
    print(f"Admin {email} is ready: log in at /admin/")


async def files_to_db():
    from app.core.config import MEDIA_ROOT, PRIVATE_MEDIA_ROOT

    count = size = 0
    for root in (MEDIA_ROOT, PRIVATE_MEDIA_ROOT):
        for path in sorted(p for p in root.rglob("*") if p.is_file()):
            data = path.read_bytes()
            await files.write_file(root, path.relative_to(root).as_posix(), data)
            count, size = count + 1, size + len(data)
    print(f"Files copied to the database: {count} ({size / 1024 / 1024:.1f} MB)")


async def db_to_disk(names):
    from app.core.config import PRIVATE_MEDIA_ROOT

    for name in names:
        data = await files.read_stored(PRIVATE_MEDIA_ROOT, name)
        if data is not None:
            path = PRIVATE_MEDIA_ROOT / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
            os.chmod(path, 0o600)
            print(f"{name}: restored from the database")


async def has_jobs():
    async with SessionLocal() as db:
        return await db.scalar(select(Job.id).limit(1)) is not None


async def has_places():
    async with SessionLocal() as db:
        return await db.scalar(select(Place.id).where(Place.source == "osm").limit(1)) is not None


async def telegram_webhook(base_url):
    if not telegram.configured():
        print("TELEGRAM_BOT_TOKEN and TELEGRAM_BOT_NAME are not in .env: skipped.")
        return False
    result = await telegram.set_webhook(base_url)
    print("Telegram webhook is set." if result.get("ok") else f"Telegram webhook failed: {result.get('description')}")
    return bool(result.get("ok"))


def main():
    parser = argparse.ArgumentParser(prog="python -m app.cli")
    commands = parser.add_subparsers(dest="command", required=True)
    su = commands.add_parser("createsuperuser")
    su.add_argument("--email")
    su.add_argument("--from-env", action="store_true")
    jobs = commands.add_parser("import-jobs")
    jobs.add_argument("--limit", type=int, default=20)
    commands.add_parser("send-reminders")
    commands.add_parser("has-jobs")
    commands.add_parser("has-places")
    places = commands.add_parser("import-places")
    places.add_argument("--region", action="append")
    places.add_argument("--category", action="append")
    commands.add_parser("check-flights")
    commands.add_parser("update-rates")
    housing = commands.add_parser("import-housing")
    housing.add_argument("--channel", action="append")
    housing.add_argument("--pages", type=int, default=4)
    housing.add_argument("--no-photos", action="store_true")
    hook = commands.add_parser("telegram-webhook")
    hook.add_argument("--url", default=None)
    copy = commands.add_parser("copy-from-sqlite")
    copy.add_argument("path")
    copy_db = commands.add_parser("copy-database")
    copy_db.add_argument("source")
    commands.add_parser("files-to-db")
    restore = commands.add_parser("restore-private")
    restore.add_argument("names", nargs="+")
    args = parser.parse_args()

    if args.command == "createsuperuser" and args.from_env:
        email, password = os.environ.get("ADMIN_EMAIL", "").strip().lower(), os.environ.get("ADMIN_PASSWORD", "")
        if not (email and password):
            print("ADMIN_EMAIL and ADMIN_PASSWORD are not set: skipped.")
            return
        problems = asyncio.run(password_problems(password, email))
        if problems:
            print("ADMIN_PASSWORD: " + " ".join(problems))
            sys.exit(1)
        asyncio.run(create_superuser(email, password))
    elif args.command == "createsuperuser":
        email = (args.email or input("Email: ")).strip().lower()
        while True:
            password = getpass.getpass("Password: ")
            if password != getpass.getpass("Password (again): "):
                print("The passwords do not match.")
                continue
            problems = asyncio.run(password_problems(password, email))
            if problems:
                print(" ".join(problems))
                continue
            break
        asyncio.run(create_superuser(email, password))
    elif args.command == "import-jobs":
        asyncio.run(run_import_jobs(limit=args.limit))
    elif args.command == "send-reminders":
        asyncio.run(run_send_reminders())
    elif args.command == "import-places":
        asyncio.run(run_import_places(regions=args.region, categories=args.category))
    elif args.command == "check-flights":
        asyncio.run(run_check_flight_watches())
    elif args.command == "update-rates":
        asyncio.run(run_update_rates())
    elif args.command == "import-housing":
        asyncio.run(run_import_housing(channels=args.channel, pages=args.pages, with_photos=not args.no_photos))
    elif args.command == "copy-from-sqlite":
        asyncio.run(copy_sqlite_to_postgres(args.path))
    elif args.command == "copy-database":
        asyncio.run(copy_database(args.source))
    elif args.command == "files-to-db":
        files.settings.files_in_db = True
        asyncio.run(files_to_db())
    elif args.command == "restore-private":
        asyncio.run(db_to_disk(args.names))
    elif args.command == "telegram-webhook":
        from app.core.config import settings

        sys.exit(0 if asyncio.run(telegram_webhook(args.url or settings.site_url)) else 1)
    elif args.command == "has-places":
        sys.exit(0 if asyncio.run(has_places()) else 1)
    elif args.command == "has-jobs":
        sys.exit(0 if asyncio.run(has_jobs()) else 1)


if __name__ == "__main__":
    main()
