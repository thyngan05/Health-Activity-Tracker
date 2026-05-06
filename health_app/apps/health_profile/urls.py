from django.urls import path, include
from rest_framework.routers import DefaultRouter

from . import views

app_name = 'health_profile'

router = DefaultRouter()
router.register('', views.HealthProfileViewSet, basename='health-profile')
router.register('daily-trackings', views.DailyTrackingViewSet, basename='daily-tracking')

urlpatterns = [
    path('', include(router.urls)),
]
