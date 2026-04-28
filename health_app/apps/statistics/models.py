from django.db import models

from apps.base.models import BaseModel
from apps.accounts.models import User


class HealthReport(BaseModel):
    class Period(models.TextChoices):
        WEEK  = 'week',  'Week'
        MONTH = 'month', 'Month'
        YEAR  = 'year',  'Year'

    user              = models.ForeignKey(User, on_delete=models.CASCADE, related_name='health_reports')
    period_type       = models.CharField(max_length=10, choices=Period.choices)
    period_start      = models.DateField()
    period_end        = models.DateField()
    avg_bmi           = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    total_workout_min = models.IntegerField(default=0)
    total_cal_burned  = models.IntegerField(default=0)
    avg_water_ml      = models.IntegerField(default=0)
    avg_steps         = models.IntegerField(default=0)
    avg_sleep_hours   = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    # created_date (kế thừa từ BaseModel) đóng vai trò generated_at

    class Meta:
        ordering = ['-period_start']

    def __str__(self):
        return f"{self.user.email} - {self.period_type}: {self.period_start} -> {self.period_end}"
