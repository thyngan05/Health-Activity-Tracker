from rest_framework import serializers

from apps.accounts.models import User
from .models import NutritionPlan, Meal


class MealListSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Meal
        fields = ['id', 'meal_name', 'meal_type', 'day_of_week',
                  'total_calories', 'total_protein_g', 'total_carb_g', 'total_fat_g']


class MealDetailSerializer(MealListSerializer):
    class Meta:
        model  = MealListSerializer.Meta.model
        fields = MealListSerializer.Meta.fields + ['created_date']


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
        data['meals'] = MealDetailSerializer(instance.meals.all(), many=True).data
        if instance.expert:
            data['expert'] = {'id': instance.expert.id, 'name': instance.expert.user.full_name}
        return data
