from django.urls import path, include
from rest_framework.routers import DefaultRouter

from . import views

app_name = 'workout'

r = DefaultRouter()
r.register('exercises', views.ExerciseViewSet,basename='exercise')
r.register('plans', views.WorkoutPlanViewSet,basename='workout-plan')
r.register('sessions',views.WorkoutSessionViewSet,basename='workout-session')

urlpatterns = [
    path('', include(r.urls)),
]
