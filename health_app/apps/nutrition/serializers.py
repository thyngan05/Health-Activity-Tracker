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
        fields = ['id', 'food_item', 'food_name', 'quantity_g',
                  'calories', 'protein_g', 'carb_g', 'fat_g']
        extra_kwargs = {
            # food_item FK: optional — used for catalog lookup
            'food_item':  {'write_only': True, 'required': False, 'allow_null': True},
            # food_name: required for manual entry, optional when food_item provided
            'food_name':  {'required': False},
            'quantity_g': {'required': False},
            # macros: writable for manual entry; model.save() overrides when food_item is set
            'calories':   {'required': False},
            'protein_g':  {'required': False},
            'carb_g':     {'required': False},
            'fat_g':      {'required': False},
        }

    def validate(self, data):
        has_catalog = bool(data.get('food_item'))
        has_name    = bool(str(data.get('food_name', '')).strip())
        if not has_catalog and not has_name:
            raise serializers.ValidationError({'food_name': 'Cần nhập tên thực phẩm.'})
        return data

    def to_representation(self, instance):
        data = super().to_representation(instance)
        # Replace FK id with full catalog object (if linked)
        data['food_item'] = FoodItemSerializer(instance.food_item).data if instance.food_item_id else None
        return data


class MealListSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Meal
        fields = ['id', 'meal_name', 'meal_type', 'day_of_week',
                  'total_calories', 'total_protein_g', 'total_carb_g', 'total_fat_g']
        # total_* are writable so users can PATCH macros directly on a meal


class MealDetailSerializer(MealListSerializer):
    class Meta:
        model  = MealListSerializer.Meta.model
        fields = MealListSerializer.Meta.fields + ['created_date']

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
        # Use MealDetailSerializer so each meal includes its food_items list
        data['meals'] = MealDetailSerializer(instance.meals.all(), many=True).data
        if instance.expert:
            data['expert'] = {'id': instance.expert.id, 'name': instance.expert.user.full_name}
        return data
