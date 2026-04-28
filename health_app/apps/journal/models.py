from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator

from apps.base.models import BaseModel
from apps.accounts.models import User


class HealthJournal(BaseModel):
    class Mood(models.TextChoices):
        GREAT   = 'great',   'Great'
        GOOD    = 'good',    'Good'
        NEUTRAL = 'neutral', 'Neutral'
        BAD     = 'bad',     'Bad'

    user         = models.ForeignKey(User, on_delete=models.CASCADE, related_name='journals')
    session      = models.ForeignKey('workout.WorkoutSession',on_delete=models.SET_NULL,null=True, blank=True,related_name='journals',)
    entry_date   = models.DateField(db_index=True)
    content      = models.TextField()
    mood         = models.CharField(max_length=10, choices=Mood.choices, default=Mood.NEUTRAL)
    energy_level = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(10)])

    class Meta:
        ordering = ['-entry_date']

    def __str__(self):
        return f"{self.user.email} - {self.entry_date} [{self.mood}]"
