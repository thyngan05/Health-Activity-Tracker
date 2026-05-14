from django.contrib import admin

from apps.base.admin import my_admin_site
from .models import HealthReport


class HealthReportAdmin(admin.ModelAdmin):
    list_display  = ['user', 'period_type', 'period_start', 'period_end', 'avg_bmi', 'total_workout_min', 'created_date']
    list_filter   = ['period_type']
    search_fields = ['user__email']
    date_hierarchy = 'period_start'


my_admin_site.register(HealthReport, HealthReportAdmin)
