from django.db import models

from apps.base.models import BaseModel
from apps.accounts.models import User


class HealthProfile(BaseModel):
    class Goal(models.TextChoices):
        LOSE     = 'lose',     'Lose Weight'
        GAIN     = 'gain',     'Gain Muscle'
        MAINTAIN = 'maintain', 'Maintain'

    class ActivityLevel(models.TextChoices):
        SEDENTARY   = 'sedentary',   'Sedentary'
        LIGHT       = 'light',       'Light'
        MODERATE    = 'moderate',    'Moderate'
        ACTIVE      = 'active',      'Active'
        VERY_ACTIVE = 'very_active', 'Very Active'

    class Gender(models.TextChoices):
        MALE   = 'male',   'Male'
        FEMALE = 'female', 'Female'
        OTHER  = 'other',  'Other'

    user             = models.OneToOneField(User, on_delete=models.CASCADE, related_name='health_profile')
    height_cm        = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    weight_kg        = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    date_of_birth    = models.DateField(null=True, blank=True)
    gender           = models.CharField(max_length=10, choices=Gender.choices, null=True, blank=True)
    goal             = models.CharField(max_length=10, choices=Goal.choices, null=True, blank=True)
    activity_level   = models.CharField(max_length=15, choices=ActivityLevel.choices, null=True, blank=True)
    target_weight_kg    = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    daily_steps_goal    = models.IntegerField(default=10000)
    daily_water_goal_ml = models.IntegerField(default=2500)
    daily_calories_goal = models.IntegerField(default=500)
    # Bệnh nền — lưu dạng chuỗi phân cách bằng dấu phẩy, VD: "Tiểu đường, Cao huyết áp"
    medical_conditions  = models.TextField(null=True, blank=True,
                                           help_text='VD: Tiểu đường, Cao huyết áp')

    #thuoc tinh truy xuat
    @property
    def bmi(self):
        if self.height_cm and self.weight_kg and self.height_cm > 0:
            h = float(self.height_cm) / 100
            return round(float(self.weight_kg) / (h * h), 2)
        return None

    def __str__(self):
        return f"HealthProfile({self.user.email})"


class DailyTracking(BaseModel):
    user            = models.ForeignKey(User, on_delete=models.CASCADE, related_name='daily_trackings')
    date            = models.DateField(db_index=True)
    water_ml        = models.IntegerField(default=0)
    steps           = models.IntegerField(default=0)
    heart_rate_avg  = models.IntegerField(null=True, blank=True)
    heart_rate_max  = models.IntegerField(null=True, blank=True)
    calories_burned = models.IntegerField(default=0)
    sleep_hours     = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    weight_kg       = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)

    class Meta:
        unique_together = ('user', 'date')
        indexes = [models.Index(fields=['user', 'date'])]

    def __str__(self):
        return f"{self.user.email} — {self.date}"
