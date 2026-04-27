from django.urls import path, include
from rest_framework.routers import DefaultRouter

from . import views

app_name = 'workout'

workout_router = DefaultRouter()
workout_router.register('plans', views.WorkoutPlanViewSet, basename='workout-plan')
workout_router.register('sessions', views.WorkoutSessionViewSet, basename='workout-session')
workout_router.register('exercises', views.ExerciseViewSet, basename='exercise')

urlpatterns = [
    path('', include(workout_router.urls)),
]


