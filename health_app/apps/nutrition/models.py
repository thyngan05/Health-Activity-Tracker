from django.db import models

from apps.base.models import BaseModel
from apps.accounts.models import User, ExpertProfile


class NutritionPlan(BaseModel):
    class Status(models.TextChoices):
        DRAFT  = 'draft',  'Draft'
        ACTIVE = 'active', 'Active'
        DONE   = 'done',   'Done'

    class Goal(models.TextChoices):
        LOSE     = 'lose',     'Lose'
        GAIN     = 'gain',     'Gain'
        MAINTAIN = 'maintain', 'Maintain'

    user           = models.ForeignKey(User, on_delete=models.CASCADE, related_name='nutrition_plans')
    expert         = models.ForeignKey(ExpertProfile, on_delete=models.SET_NULL,
                                       null=True, blank=True, related_name='expert_nutrition_plans')
    plan_name      = models.CharField(max_length=150)
    goal           = models.CharField(max_length=10, choices=Goal.choices)
    total_calories = models.IntegerField(default=2000)
    start_date     = models.DateField(null=True, blank=True)
    end_date       = models.DateField(null=True, blank=True)
    status         = models.CharField(max_length=10, choices=Status.choices, default=Status.DRAFT)

    def __str__(self):
        return f"{self.plan_name} ({self.user.email})"


class FoodItem(BaseModel):
    food_name         = models.CharField(max_length=150, db_index=True)
    calories_per_100g = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    protein_per_100g  = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    carb_per_100g     = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    fat_per_100g      = models.DecimalField(max_digits=6, decimal_places=2, default=0)

    def __str__(self):
        return self.food_name


class Meal(BaseModel):
    class MealType(models.TextChoices):
        BREAKFAST = 'breakfast', 'Breakfast'
        LUNCH     = 'lunch',     'Lunch'
        DINNER    = 'dinner',    'Dinner'
        SNACK     = 'snack',     'Snack'

    class Day(models.TextChoices):
        MON = 'Mon', 'Mon'
        TUE = 'Tue', 'Tue'
        WED = 'Wed', 'Wed'
        THU = 'Thu', 'Thu'
        FRI = 'Fri', 'Fri'
        SAT = 'Sat', 'Sat'
        SUN = 'Sun', 'Sun'

    nutrition_plan  = models.ForeignKey(NutritionPlan, on_delete=models.CASCADE, related_name='meals')
    meal_type       = models.CharField(max_length=10, choices=MealType.choices)
    meal_name       = models.CharField(max_length=150)
    day_of_week     = models.CharField(max_length=3, choices=Day.choices)
    total_calories  = models.IntegerField(default=0)
    total_protein_g = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    total_carb_g    = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    total_fat_g     = models.DecimalField(max_digits=6, decimal_places=2, default=0)

    def __str__(self):
        return f"{self.meal_name} ({self.day_of_week} - {self.meal_type})"


class MealFoodItem(BaseModel):
    meal       = models.ForeignKey(Meal, on_delete=models.CASCADE, related_name='food_items')
    food_item  = models.ForeignKey(FoodItem, on_delete=models.CASCADE, related_name='meal_food_items')
    quantity_g = models.DecimalField(max_digits=7, decimal_places=2, default=100)
    calories   = models.IntegerField(default=0)
    protein_g  = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    carb_g     = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    fat_g      = models.DecimalField(max_digits=6, decimal_places=2, default=0)

    def __str__(self):
        return f"{self.food_item.food_name} x{self.quantity_g}g (meal {self.meal_id})"
