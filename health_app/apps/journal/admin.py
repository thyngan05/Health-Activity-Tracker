from django.contrib import admin

from apps.base.admin import my_admin_site
from .models import HealthJournal


class HealthJournalAdmin(admin.ModelAdmin):
    list_display   = ['user', 'entry_date', 'mood', 'energy_level', 'session']
    list_filter    = ['mood', 'entry_date']
    search_fields  = ['user__email', 'content']
    date_hierarchy = 'entry_date'


my_admin_site.register(HealthJournal, HealthJournalAdmin)
