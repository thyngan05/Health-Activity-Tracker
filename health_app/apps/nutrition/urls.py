from django.urls import path, include
from rest_framework.routers import DefaultRouter

from . import views

app_name = 'nutrition'

router = DefaultRouter()
router.register('plans', views.NutritionPlanViewSet, basename='plan')
router.register('meals', views.MealViewSet, basename='meal')
router.register('foods', views.FoodItemViewSet, basename='food')

urlpatterns = [
    path('', include(router.urls)),
]
