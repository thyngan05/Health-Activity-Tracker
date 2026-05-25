from django.contrib import admin

from apps.base.admin import my_admin_site
from .models import NutritionPlan, Meal


class MealInline(admin.TabularInline):
    model  = Meal
    extra  = 0
    fields = ['meal_name', 'meal_type', 'day_of_week',
              'total_calories', 'total_protein_g', 'total_carb_g', 'total_fat_g']


class NutritionPlanAdmin(admin.ModelAdmin):
    list_display  = ['plan_name', 'user', 'goal', 'status', 'total_calories', 'start_date', 'end_date']
    list_filter   = ['status', 'goal']
    search_fields = ['plan_name', 'user__email']
    inlines       = [MealInline]


class MealAdmin(admin.ModelAdmin):
    list_display  = ['meal_name', 'nutrition_plan', 'meal_type', 'day_of_week', 'total_calories']
    list_filter   = ['meal_type', 'day_of_week']
    search_fields = ['meal_name']


my_admin_site.register(NutritionPlan, NutritionPlanAdmin)
my_admin_site.register(Meal, MealAdmin)
