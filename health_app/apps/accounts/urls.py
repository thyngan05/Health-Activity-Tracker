from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

app_name = 'accounts'

r = DefaultRouter()
r.register('users',views.UserViewSet,basename='user')
r.register('experts',views.ExpertProfileViewSet,basename='expert')
r.register('connections',views.UserExpertConnectionViewSet,basename='connection')

urlpatterns = [
    path('', include(r.urls)),
    path('register/', views.RegisterView.as_view(), name='register'),
    path('forgot-password/', views.ForgotPasswordView.as_view(), name='forgot-password'),
    path('reset-password/', views.ResetPasswordView.as_view(), name='reset-password'),
]
