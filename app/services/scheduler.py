import asyncio
import logging
from datetime import datetime
from zoneinfo import ZoneInfo

from app import tasks
from app.core.config import TIME_ZONE

logger = logging.getLogger(__name__)

JOBS = {
    "app.worker.import_jobs": tasks.run_import_jobs,
    "app.worker.import_housing": tasks.run_import_housing,
    "app.worker.send_reminders": tasks.run_send_reminders,
    "app.worker.check_flight_watches": tasks.run_check_flight_watches,
    "app.worker.update_rates": tasks.run_update_rates,
    "app.worker.import_places": tasks.run_import_places,
}


def due(schedule, now):
    return (now.minute in schedule.minute and now.hour in schedule.hour
            and now.isoweekday() % 7 in schedule.day_of_week
            and now.day in schedule.day_of_month and now.month in schedule.month_of_year)


async def run_job(name, job):
    try:
        await job(log=logger.info)
    except Exception:
        logger.exception("Scheduled job %s failed", name)


async def run_forever():
    from app.worker import celery

    zone = ZoneInfo(TIME_ZONE)
    running = set()
    while True:
        now = datetime.now(zone)
        for entry in celery.conf.beat_schedule.values():
            job = JOBS.get(entry["task"])
            if job and entry["task"] not in running and due(entry["schedule"], now):
                running.add(entry["task"])
                task = asyncio.create_task(run_job(entry["task"], job))
                task.add_done_callback(lambda _, name=entry["task"]: running.discard(name))
        await asyncio.sleep(60 - datetime.now(zone).second + 1)
