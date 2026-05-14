from django.contrib import admin

from apps.base.admin import my_admin_site
from .models import NutritionPlan, FoodItem, Meal, MealFoodItem


class MealFoodItemInline(admin.TabularInline):
    model  = MealFoodItem
    extra  = 0
    fields = ['food_item', 'quantity_g', 'calories', 'protein_g', 'carb_g', 'fat_g']


class MealInline(admin.TabularInline):
    model  = Meal
    extra  = 0
    fields = ['meal_name', 'meal_type', 'day_of_week', 'total_calories']


class FoodItemAdmin(admin.ModelAdmin):
    list_display  = ['food_name', 'calories_per_100g', 'protein_per_100g', 'carb_per_100g', 'fat_per_100g']
    search_fields = ['food_name']


class NutritionPlanAdmin(admin.ModelAdmin):
    list_display = ['plan_name', 'user', 'goal', 'status', 'total_calories', 'start_date', 'end_date']
    list_filter  = ['status', 'goal']
    search_fields = ['plan_name', 'user__email']
    inlines      = [MealInline]


class MealAdmin(admin.ModelAdmin):
    list_display  = ['meal_name', 'nutrition_plan', 'meal_type', 'day_of_week', 'total_calories']
    list_filter   = ['meal_type', 'day_of_week']
    search_fields = ['meal_name']
    inlines       = [MealFoodItemInline]


my_admin_site.register(FoodItem, FoodItemAdmin)
my_admin_site.register(NutritionPlan, NutritionPlanAdmin)
my_admin_site.register(Meal, MealAdmin)
