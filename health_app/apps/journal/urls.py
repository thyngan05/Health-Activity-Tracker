from django.urls import path, include
from rest_framework.routers import DefaultRouter

from . import views

app_name = 'journal'

router = DefaultRouter()
router.register('', views.HealthJournalViewSet, basename='journal')

urlpatterns = [
    path('', include(router.urls)),
]
