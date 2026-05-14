from django.contrib import admin

from apps.base.admin import my_admin_site
from .models import Reminder


class ReminderAdmin(admin.ModelAdmin):
    list_display  = ['user', 'type', 'title', 'remind_time', 'repeat_days', 'active']
    list_filter   = ['type', 'active']
    search_fields = ['user__email', 'title']


my_admin_site.register(Reminder, ReminderAdmin)
