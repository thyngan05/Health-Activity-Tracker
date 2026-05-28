from rest_framework import serializers

from apps.accounts.models import User
from .models import MuscleGroup, Exercise, WorkoutPlan, PlanExercise, WorkoutSession


class MuscleGroupSerializer(serializers.ModelSerializer):
    class Meta:
        model  = MuscleGroup
        fields = ['id', 'name']


class ExerciseListSerializer(serializers.ModelSerializer):
    primary_muscle    = MuscleGroupSerializer(read_only=True)
    secondary_muscles = MuscleGroupSerializer(many=True, read_only=True)

    class Meta:
        model  = Exercise
        fields = ['id', 'name', 'category', 'primary_muscle', 'secondary_muscles', 'difficulty', 'duration_min', 'cal_per_min']


class ExerciseDetailSerializer(ExerciseListSerializer):
    class Meta:
        model  = ExerciseListSerializer.Meta.model
        fields = ExerciseListSerializer.Meta.fields + ['description', 'video_url', 'created_date']

class PlanExerciseSerializer(serializers.ModelSerializer):
    exercise    = ExerciseListSerializer(read_only=True)
    exercise_id = serializers.PrimaryKeyRelatedField(queryset=Exercise.objects.filter(active=True), source='exercise', write_only=True)

    class Meta:
        model  = PlanExercise
        fields = ['id', 'exercise', 'exercise_id', 'day_of_week', 'sets', 'reps', 'duration_min', 'order_index']


class WorkoutPlanListSerializer(serializers.ModelSerializer):
    exercise_count = serializers.IntegerField(source='plan_exercises.count', read_only=True)

    class Meta:
        model  = WorkoutPlan
        fields = ['id', 'plan_name', 'goal', 'status', 'frequency_per_week', 'start_date', 'end_date', 'exercise_count']


class WorkoutPlanDetailSerializer(WorkoutPlanListSerializer):
    plan_exercises = PlanExerciseSerializer(many=True, read_only=True)
    user_id = serializers.PrimaryKeyRelatedField( queryset=User.objects.filter(role=User.Role.USER),source='user',write_only=True,required=False,
    )

    class Meta:
        model  = WorkoutPlanListSerializer.Meta.model
        fields = WorkoutPlanListSerializer.Meta.fields + ['user_id', 'plan_exercises', 'expert', 'created_date']

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if instance.expert:
            data['expert'] = {
                'id':   instance.expert.id,
                'name': instance.expert.user.full_name,
            }
        return data


class WorkoutSessionListSerializer(serializers.ModelSerializer):
    class Meta:
        model  = WorkoutSession
        fields = ['id', 'session_date', 'duration_min', 'calories_burned', 'status']


class WorkoutSessionDetailSerializer(WorkoutSessionListSerializer):
    class Meta:
        model  = WorkoutSessionListSerializer.Meta.model
        fields = WorkoutSessionListSerializer.Meta.fields + ['plan', 'note', 'created_date']
        extra_kwargs = {
            'plan': {'read_only': True},
        }
