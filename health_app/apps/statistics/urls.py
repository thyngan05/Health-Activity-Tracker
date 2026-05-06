from django.urls import path, include
from rest_framework.routers import DefaultRouter

from . import views

app_name = 'statistics'

router = DefaultRouter()
router.register('', views.HealthReportViewSet, basename='report')

urlpatterns = [
    path('', include(router.urls)),
]
