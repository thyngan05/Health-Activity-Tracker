"""
Signals for apps.nutrition:
  - After any MealFoodItem is saved (create / update / soft-delete),
    recalculate the parent Meal's total macro fields.
"""
from decimal import Decimal

from django.db.models import Sum
from django.db.models.signals import post_save
from django.dispatch import receiver

from .models import MealFoodItem


@receiver(post_save, sender=MealFoodItem)
def update_meal_totals(sender, instance, **kwargs):
    """Sum active food-items in this meal and push totals to Meal row."""
    from .models import Meal  # local import avoids circular reference

    active_items = MealFoodItem.objects.filter(meal_id=instance.meal_id, active=True)
    agg = active_items.aggregate(
        cal=Sum('calories'),
        prot=Sum('protein_g'),
        carb=Sum('carb_g'),
        fat=Sum('fat_g'),
    )
    Meal.objects.filter(pk=instance.meal_id).update(
        total_calories  = agg['cal']  or 0,
        total_protein_g = agg['prot'] or Decimal('0'),
        total_carb_g    = agg['carb'] or Decimal('0'),
        total_fat_g     = agg['fat']  or Decimal('0'),
    )
