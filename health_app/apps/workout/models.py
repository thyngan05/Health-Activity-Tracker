from django.db import models
from ckeditor.fields import RichTextField

from apps.base.models import BaseModel
from apps.accounts.models import User, ExpertProfile


class MuscleGroup(BaseModel):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class Exercise(BaseModel):
    class Difficulty(models.TextChoices):
        EASY   = 'easy',   'Easy'
        MEDIUM = 'medium', 'Medium'
        HARD   = 'hard',   'Hard'

    name              = models.CharField(max_length=150, db_index=True)
    category          = models.CharField(max_length=80, null=True, blank=True)
    primary_muscle    = models.ForeignKey(MuscleGroup, null=True, blank=True, on_delete=models.SET_NULL, related_name='primary_exercises')
    secondary_muscles = models.ManyToManyField(MuscleGroup, blank=True, related_name='secondary_exercises')
    description       = RichTextField(null=True, blank=True)
    duration_min      = models.IntegerField(default=30)
    cal_per_min       = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    difficulty        = models.CharField(max_length=10, choices=Difficulty.choices, default=Difficulty.MEDIUM)
    video_url         = models.CharField(max_length=500, null=True, blank=True)

    def __str__(self):
        return self.name


class WorkoutPlan(BaseModel):
    class Status(models.TextChoices):
        DRAFT  = 'draft',  'Draft'
        ACTIVE = 'active', 'Active'
        DONE   = 'done',   'Done'

    class Goal(models.TextChoices):
        LOSE     = 'lose',     'Lose'
        GAIN     = 'gain',     'Gain'
        MAINTAIN = 'maintain', 'Maintain'

    user               = models.ForeignKey(User, on_delete=models.CASCADE, related_name='workout_plans')
    expert             = models.ForeignKey(ExpertProfile, on_delete=models.SET_NULL,
                                           null=True, blank=True, related_name='expert_plans')
    plan_name          = models.CharField(max_length=150)
    goal               = models.CharField(max_length=10, choices=Goal.choices)
    start_date         = models.DateField(null=True, blank=True)
    end_date           = models.DateField(null=True, blank=True)
    frequency_per_week = models.IntegerField(default=3)
    status             = models.CharField(max_length=10, choices=Status.choices, default=Status.DRAFT)

    def __str__(self):
        return f"{self.plan_name} ({self.user.email})"


class PlanExercise(BaseModel):
    class Day(models.TextChoices):
        MON = 'Mon', 'Mon'
        TUE = 'Tue', 'Tue'
        WED = 'Wed', 'Wed'
        THU = 'Thu', 'Thu'
        FRI = 'Fri', 'Fri'
        SAT = 'Sat', 'Sat'
        SUN = 'Sun', 'Sun'

    plan         = models.ForeignKey(WorkoutPlan, on_delete=models.CASCADE, related_name='plan_exercises')
    exercise     = models.ForeignKey(Exercise, on_delete=models.CASCADE, related_name='plan_exercises')
    day_of_week  = models.CharField(max_length=3, choices=Day.choices)
    sets         = models.IntegerField(null=True, blank=True)
    reps         = models.IntegerField(null=True, blank=True)
    duration_min = models.IntegerField(null=True, blank=True)
    order_index  = models.IntegerField(default=0)

    class Meta:
        ordering = ['day_of_week', 'order_index']

    def __str__(self):
        return f"{self.plan.plan_name} - {self.exercise.name} ({self.day_of_week})"


class WorkoutSession(BaseModel):
    class Status(models.TextChoices):
        DONE    = 'done',    'Done'
        SKIPPED = 'skipped', 'Skipped'

    user            = models.ForeignKey(User, on_delete=models.CASCADE, related_name='workout_sessions')
    plan            = models.ForeignKey(WorkoutPlan, on_delete=models.SET_NULL,
                                        null=True, blank=True, related_name='sessions')
    session_date    = models.DateField(auto_now_add=True)
    duration_min    = models.IntegerField(default=0)
    calories_burned = models.IntegerField(default=0)
    status          = models.CharField(max_length=10, choices=Status.choices, default=Status.DONE)
    note            = models.TextField(null=True, blank=True)

    def __str__(self):
        return f"{self.user.email} - {self.session_date} [{self.status}]"
