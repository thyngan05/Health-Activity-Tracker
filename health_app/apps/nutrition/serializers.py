from rest_framework import serializers

from apps.accounts.models import User
from .models import NutritionPlan, Meal, FoodItem, MealFoodItem


class FoodItemSerializer(serializers.ModelSerializer):
    class Meta:
        model  = FoodItem
        fields = ['id', 'food_name', 'calories_per_100g', 'protein_per_100g', 'carb_per_100g', 'fat_per_100g']


class MealFoodItemSerializer(serializers.ModelSerializer):
    class Meta:
        model  = MealFoodItem
        fields = ['id', 'food_item', 'quantity_g', 'calories', 'protein_g', 'carb_g', 'fat_g']
        extra_kwargs = {
            'food_item': {'write_only': True}, 
        }

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['food_item'] = FoodItemSerializer(instance.food_item).data
        return data


class MealListSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Meal
        fields = ['id', 'meal_name', 'meal_type', 'day_of_week', 'total_calories']


class MealDetailSerializer(MealListSerializer):
    class Meta:
        model  = MealListSerializer.Meta.model
        fields = MealListSerializer.Meta.fields + [
            'total_protein_g', 'total_carb_g', 'total_fat_g', 'created_date'
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['food_items'] = MealFoodItemSerializer(instance.food_items.all(), many=True).data
        return data


class NutritionPlanListSerializer(serializers.ModelSerializer):
    class Meta:
        model  = NutritionPlan
        fields = ['id', 'plan_name', 'goal', 'status', 'total_calories', 'start_date', 'end_date']


class NutritionPlanDetailSerializer(NutritionPlanListSerializer):
    user_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role=User.Role.USER),
        source='user',
        write_only=True,
        required=False,
    )

    class Meta:
        model  = NutritionPlanListSerializer.Meta.model
        fields = NutritionPlanListSerializer.Meta.fields + ['user_id', 'created_date']

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['meals'] = MealListSerializer(instance.meals.all(), many=True).data
        if instance.expert:
            data['expert'] = {'id': instance.expert.id, 'name': instance.expert.user.full_name}
        return data
