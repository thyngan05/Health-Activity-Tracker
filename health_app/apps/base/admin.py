from datetime import date

from dateutil.relativedelta import relativedelta
from django.contrib import admin
from django.db.models import Count
from django.db.models.functions import TruncMonth
from django.template.response import TemplateResponse
from django.urls import path


class MyAdminSite(admin.AdminSite):
    site_header = 'Health Tracker — Quản trị'
    site_title  = 'Health Tracker'
    index_title = 'Bảng điều khiển'

    def get_urls(self):
        return [
            path('stats/', self.admin_view(self.stats_view), name='stats'),
        ] + super().get_urls()

    def stats_view(self, request):
        from apps.accounts.models import User, UserExpertConnection
        from apps.workout.models import WorkoutSession
        from apps.statistics.models import HealthReport

        six_months_ago = date.today() - relativedelta(months=6)

        user_by_month = list(
            User.objects
            .filter(date_joined__date__gte=six_months_ago)
            .annotate(month=TruncMonth('date_joined'))
            .values('month')
            .annotate(count=Count('id'))
            .order_by('month')
        )
        session_by_month = list(
            WorkoutSession.objects
            .filter(session_date__gte=six_months_ago, status='done')
            .annotate(month=TruncMonth('session_date'))
            .values('month')
            .annotate(count=Count('id'))
            .order_by('month')
        )

        context = {
            **self.each_context(request),
            'title': 'Thống kê hệ thống',
            'total_users':       User.objects.filter(role='user').count(),
            'total_experts':     User.objects.filter(role='expert').count(),
            'total_connections': UserExpertConnection.objects.filter(status='active').count(),
            'total_sessions':    WorkoutSession.objects.filter(status='done').count(),
            'total_reports':     HealthReport.objects.count(),
            'user_labels':  [item['month'].strftime('%m/%Y') for item in user_by_month],
            'user_counts':  [item['count'] for item in user_by_month],
            'session_labels': [item['month'].strftime('%m/%Y') for item in session_by_month],
            'session_counts': [item['count'] for item in session_by_month],
        }
        return TemplateResponse(request, 'admin/stats.html', context)


my_admin_site = MyAdminSite(name='myadmin')
