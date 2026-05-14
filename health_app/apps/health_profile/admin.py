from django.contrib import admin

from apps.base.admin import my_admin_site
from .models import HealthProfile, DailyTracking


class HealthProfileAdmin(admin.ModelAdmin):
    list_display   = ['user', 'height_cm', 'weight_kg', 'goal', 'activity_level', 'gender']
    list_filter    = ['goal', 'activity_level', 'gender']
    search_fields  = ['user__email', 'user__full_name']
    readonly_fields = ['bmi_display']

    def bmi_display(self, obj):
        return obj.bmi or '—'
    bmi_display.short_description = 'BMI'


class DailyTrackingAdmin(admin.ModelAdmin):
    list_display   = ['user', 'date', 'water_ml', 'steps', 'calories_burned', 'sleep_hours', 'weight_kg']
    list_filter    = ['date']
    search_fields  = ['user__email']
    date_hierarchy = 'date'


my_admin_site.register(HealthProfile, HealthProfileAdmin)
my_admin_site.register(DailyTracking, DailyTrackingAdmin)
