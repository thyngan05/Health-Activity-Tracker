from django.db import models

from apps.base.models import BaseModel
from apps.accounts.models import User


class Notification(BaseModel):
    class Type(models.TextChoices):
        REMINDER  = 'reminder',  'Reminder'
        SYSTEM    = 'system',    'System'
        EXPERT    = 'expert',    'Expert'
        WORKOUT   = 'workout',   'Workout'
        NUTRITION = 'nutrition', 'Nutrition'

    user    = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    title   = models.CharField(max_length=200)
    body    = models.TextField()
    type    = models.CharField(max_length=15, choices=Type.choices, default=Type.SYSTEM)
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ['-created_date']

    def __str__(self):
        return f"[{self.type}] {self.title} -> {self.user.email}"
