from django.contrib import admin
from django.urls import include, path, re_path
from drf_yasg.views import get_schema_view
from drf_yasg import openapi
from rest_framework import permissions
from apps.base.admin import my_admin_site

schema_view = get_schema_view(
    openapi.Info(
        title="Course API",
        default_version='v1',
        description="APIs for CourseApp",
        contact=openapi.Contact(email="2351050183toan@ou.edu.vn"),
        license=openapi.License(name="NhuToank23"),
    ),
    public=True,
    permission_classes=(permissions.AllowAny,),
)



urlpatterns = [
    path('admin/', my_admin_site.urls),
    path('o/', include('oauth2_provider.urls', namespace='oauth2_provider')),
    path('accounts/', include('apps.accounts.urls')),
    path('workouts/', include('apps.workout.urls')),
    path('health-profile/', include('apps.health_profile.urls')),
    path('nutritions/', include('apps.nutrition.urls')),
    path('journals/', include('apps.journal.urls')),
    path('reminders/', include('apps.reminders.urls')),
    path('statistics/', include('apps.statistics.urls')),
    path('notifications/', include('apps.notifications.urls')),
    re_path(r'^ckeditor/', include('ckeditor_uploader.urls')),
    re_path(r'^swagger(?P<format>\.json|\.yaml)$',
            schema_view.without_ui(cache_timeout=0),
            name='schema-json'),
    re_path(r'^swagger/$',
            schema_view.with_ui('swagger', cache_timeout=0),
            name='schema-swagger-ui'),
    re_path(r'^redoc/$',
            schema_view.with_ui('redoc', cache_timeout=0),
            name='schema-redoc'),
]
