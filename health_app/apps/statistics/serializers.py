from rest_framework import serializers

from .models import HealthReport


class HealthReportListSerializer(serializers.ModelSerializer):
    class Meta:
        model  = HealthReport
        fields = ['id', 'period_type', 'period_start', 'period_end', 'created_date']


class HealthReportDetailSerializer(HealthReportListSerializer):
    class Meta:
        model  = HealthReportListSerializer.Meta.model
        fields = HealthReportListSerializer.Meta.fields + [
            'avg_bmi', 'total_workout_min', 'total_cal_burned',
            'avg_water_ml', 'avg_steps', 'avg_sleep_hours',
        ]


class GenerateReportSerializer(serializers.Serializer):
    period_type = serializers.ChoiceField(choices=HealthReport.Period.choices)
