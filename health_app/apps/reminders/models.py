from django.db import models

from apps.base.models import BaseModel
from apps.accounts.models import User, ExpertProfile


class Reminder(BaseModel):
    class Type(models.TextChoices):
        WATER   = 'water',   'Water'
        WORKOUT = 'workout', 'Workout'
        REST    = 'rest',    'Rest'
        CUSTOM  = 'custom',  'Custom'

    user        = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reminders')
    expert      = models.ForeignKey(ExpertProfile, on_delete=models.SET_NULL,
                                    null=True, blank=True, related_name='expert_reminders')
    type        = models.CharField(max_length=10, choices=Type.choices)
    title       = models.CharField(max_length=150)
    remind_time = models.TimeField()
    repeat_days = models.CharField(max_length=50, null=True, blank=True)

    def __str__(self):
        return f"[{self.type}] {self.title} - {self.remind_time} ({self.user.email})"
