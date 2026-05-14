from django import forms
from django.contrib import admin
from ckeditor_uploader.widgets import CKEditorUploadingWidget

from apps.base.admin import my_admin_site
from .models import MuscleGroup, Exercise, WorkoutPlan, PlanExercise, WorkoutSession


class ExerciseForm(forms.ModelForm):
    description = forms.CharField(widget=CKEditorUploadingWidget(), required=False)

    class Meta:
        model  = Exercise
        fields = '__all__'


class PlanExerciseInline(admin.TabularInline):
    model  = PlanExercise
    extra  = 0
    fields = ['exercise', 'day_of_week', 'sets', 'reps', 'duration_min', 'order_index']


class MuscleGroupAdmin(admin.ModelAdmin):
    list_display  = ['name']
    search_fields = ['name']


class ExerciseAdmin(admin.ModelAdmin):
    form          = ExerciseForm
    list_display  = ['name', 'category', 'difficulty', 'duration_min', 'cal_per_min']
    list_filter   = ['difficulty', 'category']
    search_fields = ['name', 'category']


class WorkoutPlanAdmin(admin.ModelAdmin):
    list_display  = ['plan_name', 'user', 'goal', 'status', 'start_date', 'end_date']
    list_filter   = ['status', 'goal']
    search_fields = ['plan_name', 'user__email']
    inlines       = [PlanExerciseInline]


class WorkoutSessionAdmin(admin.ModelAdmin):
    list_display   = ['user', 'plan', 'session_date', 'duration_min', 'calories_burned', 'status']
    list_filter    = ['status', 'session_date']
    search_fields  = ['user__email']
    date_hierarchy = 'session_date'


my_admin_site.register(MuscleGroup, MuscleGroupAdmin)
my_admin_site.register(Exercise, ExerciseAdmin)
my_admin_site.register(WorkoutPlan, WorkoutPlanAdmin)
my_admin_site.register(WorkoutSession, WorkoutSessionAdmin)
