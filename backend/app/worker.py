from celery import Celery
import os

celery_app = Celery("tata", broker=os.getenv("REDIS_URL", "redis://localhost:6379/0"), backend=os.getenv("REDIS_URL", "redis://localhost:6379/0"))
celery_app.conf.update(task_serializer="json", accept_content=["json"], result_serializer="json", timezone="UTC", enable_utc=True)


@celery_app.task(name="tata.healthcheck")
def healthcheck() -> str:
    return "ok"
