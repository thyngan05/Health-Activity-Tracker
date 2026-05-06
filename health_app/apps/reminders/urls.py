from django.urls import path, include
from rest_framework.routers import DefaultRouter

from . import views

app_name = 'reminders'

router = DefaultRouter()
router.register('', views.ReminderViewSet, basename='reminder')

urlpatterns = [
    path('', include(router.urls)),
]
