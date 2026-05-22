from django.contrib import admin

from apps.base.admin import my_admin_site
from .models import Notification


class NotificationAdmin(admin.ModelAdmin):
    list_display  = ['user', 'title', 'type', 'is_read', 'created_date']
    list_filter   = ['type', 'is_read']
    search_fields = ['user__email', 'title']


my_admin_site.register(Notification, NotificationAdmin)
