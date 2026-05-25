from rest_framework import serializers

from .models import HealthProfile, DailyTracking


class HealthProfileSerializer(serializers.ModelSerializer):
    bmi = serializers.FloatField(read_only=True)

    class Meta:
        model  = HealthProfile
        fields = ['id', 'height_cm', 'weight_kg', 'goal', 'activity_level', 'bmi',
                  'daily_steps_goal', 'daily_water_goal_ml', 'daily_calories_goal']


class HealthProfileDetailSerializer(HealthProfileSerializer):
    class Meta:
        model  = HealthProfileSerializer.Meta.model
        fields = HealthProfileSerializer.Meta.fields + [
            'date_of_birth', 'gender', 'target_weight_kg',
            'medical_conditions', 'created_date',
        ]


class DailyTrackingListSerializer(serializers.ModelSerializer):
    class Meta:
        model  = DailyTracking
        fields = ['id', 'date', 'water_ml', 'steps', 'calories_burned', 'sleep_hours']


class DailyTrackingDetailSerializer(DailyTrackingListSerializer):
    class Meta:
        model  = DailyTrackingListSerializer.Meta.model
        fields = DailyTrackingListSerializer.Meta.fields + ['heart_rate_avg', 'heart_rate_max', 'weight_kg', 'created_date']
