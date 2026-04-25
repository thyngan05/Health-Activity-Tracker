from rest_framework import serializers

from .models import Exercise, WorkoutPlan, PlanExercise, WorkoutSession

#Danh sasch baif tap
class ExerciseListSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Exercise
        fields = ['id', 'name', 'category', 'muscle_group', 'difficulty', 'duration_min', 'cal_per_min']


class ExerciseDetailSerializer(ExerciseListSerializer):
    class Meta:
        model  = ExerciseListSerializer.Meta.model
        fields = ExerciseListSerializer.Meta.fields + ['description', 'video_url', 'created_date']
# Kế hoạch tập luyện có d/s các bài tập
class PlanExerciseSerializer(serializers.ModelSerializer):
    exercise    = ExerciseListSerializer(read_only=True)
    exercise_id = serializers.PrimaryKeyRelatedField(
        queryset=Exercise.objects.all(), source='exercise', write_only=True
    )

    class Meta:
        model  = PlanExercise
        fields = ['id', 'exercise', 'exercise_id', 'day_of_week', 'sets', 'reps', 'duration_min', 'order_index']


class WorkoutPlanListSerializer(serializers.ModelSerializer):
    class Meta:
        model  = WorkoutPlan
        fields = ['id', 'plan_name', 'goal', 'status', 'frequency_per_week', 'start_date', 'end_date']


class WorkoutPlanDetailSerializer(WorkoutPlanListSerializer):
    plan_exercises = PlanExerciseSerializer(many=True, read_only=True)

    class Meta:
        model  = WorkoutPlanListSerializer.Meta.model
        fields = WorkoutPlanListSerializer.Meta.fields + ['plan_exercises', 'expert', 'created_date']


class WorkoutSessionListSerializer(serializers.ModelSerializer):
    class Meta:
        model  = WorkoutSession
        fields = ['id', 'session_date', 'duration_min', 'calories_burned', 'status']


class WorkoutSessionDetailSerializer(WorkoutSessionListSerializer):
    class Meta:
        model  = WorkoutSessionListSerializer.Meta.model
        fields = WorkoutSessionListSerializer.Meta.fields + ['plan', 'note', 'created_date']
