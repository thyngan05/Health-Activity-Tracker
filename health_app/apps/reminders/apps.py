import os
import sys
from django.apps import AppConfig


class RemindersConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.reminders'

    def ready(self):
        # Django autoreload chạy 2 process:
        #   outer process (file watcher): RUN_MAIN không set
        #   inner process (server thật):  RUN_MAIN = 'true'
        #
        # Chỉ start scheduler ở inner process để tránh chạy 2 lần.
        # Ngoại lệ: --noreload hoặc gunicorn → không có autoreload,
        # outer/inner không tồn tại, chỉ có 1 process → vẫn start.
        use_reloader = '--noreload' not in sys.argv
        is_outer     = os.environ.get('RUN_MAIN') is None

        if use_reloader and is_outer:
            return   # outer autoreload process → bỏ qua

        from .scheduler import start
        start()
