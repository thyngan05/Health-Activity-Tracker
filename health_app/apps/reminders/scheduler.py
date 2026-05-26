"""
Chạy mỗi phút trong tiến trình Django.
Tìm reminder active có remind_time == giờ hiện tại →
tạo Notification record trong DB cho user tương ứng.
"""
from datetime import datetime
from apscheduler.schedulers.background import BackgroundScheduler
from .models import Reminder
from apps.notifications.models import Notification

# Nội dung body mặc định theo loại reminder
_TYPE_BODY = {
    'water':   'Đến giờ uống nước rồi! Hãy uống 1 ly nước để giữ sức khỏe.',
    'workout': 'Đến giờ tập luyện rồi! Hãy vận động để đạt mục tiêu hôm nay.',
    'rest':    'Đến giờ nghỉ ngơi rồi! Hãy thư giãn và nạp lại năng lượng.',
    'custom':  None,   # sẽ dùng title
}

# Map weekday() → key trong repeat_days
_DAY_MAP = {0: 'Mon', 1: 'Tue', 2: 'Wed', 3: 'Thu', 4: 'Fri', 5: 'Sat', 6: 'Sun'}


def check_and_fire_reminders():
    """Job chạy mỗi phút, tạo DB notification nếu đến giờ nhắc."""
    try:
        now          = datetime.now()
        current_time = now.strftime('%H:%M')   # "08:00"
        current_day  = _DAY_MAP[now.weekday()] # "Mon"
        today        = now.date()

        reminders = Reminder.objects.filter(active=True).select_related('user')

        for r in reminders:
            remind_hhmm = str(r.remind_time)[:5]

            # ── 1. Kiểm tra giờ khớp ──────────────────────────
            if remind_hhmm != current_time:
                continue

            # ── 2. Kiểm tra ngày lặp lại ─────────────────────
            if r.repeat_days:
                days = [d.strip() for d in r.repeat_days.split(',')]
                if current_day not in days:
                    continue

            # ── 3. Tránh tạo trùng trong cùng ngày ───────────
            already_exists = Notification.objects.filter(
                user=r.user,
                type=Notification.Type.REMINDER,
                title=r.title,
                created_date__date=today,
                active=True,
            ).exists()

            if already_exists:
                continue

            # ── 4. Tạo notification ───────────────────────────
            body = _TYPE_BODY.get(r.type) or f'Nhắc nhở: {r.title}.'
            Notification.objects.create(
                user=r.user,
                type=Notification.Type.REMINDER,
                title=r.title,
                body=body,
            )

    except Exception:
        pass


def start():
    """Khởi động BackgroundScheduler, gọi từ RemindersConfig.ready()."""
    scheduler = BackgroundScheduler()
    scheduler.add_job(
        check_and_fire_reminders,
        trigger='interval',
        minutes=1,
        id='check_reminders',
        replace_existing=True,
    )
    scheduler.start()
