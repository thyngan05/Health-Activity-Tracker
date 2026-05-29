from datetime import date

from dateutil.relativedelta import relativedelta
from django.db.models import Avg, Sum

from rest_framework import viewsets, generics, permissions, status
from rest_framework.response import Response

from apps.accounts.models import UserExpertConnection
from apps.health_profile.models import DailyTracking
from apps.workout.models import WorkoutSession
from .models import HealthReport
from . import serializers


class HealthReportViewSet(viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        connection_id = self.request.query_params.get('connection_id')

        if connection_id and user.role == 'expert':
            try:
                conn = UserExpertConnection.objects.get(
                    pk=connection_id, expert__user=user, status='active', active=True
                )
                queryset = HealthReport.objects.filter(user=conn.user, active=True)
            except UserExpertConnection.DoesNotExist:
                return HealthReport.objects.none()
        else:
            queryset = HealthReport.objects.filter(user=user, active=True)

        period_type = self.request.query_params.get('period_type')
        if period_type:
            queryset = queryset.filter(period_type=period_type)
        return queryset

    def retrieve(self, request, *args, **kwargs):
        report = generics.get_object_or_404(HealthReport, pk=kwargs['pk'], active=True)
        if report.user != request.user:
            if request.user.role == 'expert':
                connected = UserExpertConnection.objects.filter(
                    user=report.user, expert__user=request.user, status='active', active=True
                ).exists()
                if not connected:
                    return Response({'error': 'Không có quyền truy cập.'}, status=status.HTTP_403_FORBIDDEN)
            else:
                return Response({'error': 'Không có quyền truy cập.'}, status=status.HTTP_403_FORBIDDEN)
        return Response(serializers.HealthReportDetailSerializer(report).data)

    def get_serializer_class(self):
        if self.action in ['retrieve', 'create']:
            return serializers.HealthReportDetailSerializer
        return serializers.HealthReportListSerializer

    def get_report_period(self, period_type):
        end = date.today()
        if period_type == 'week':
            start = end - relativedelta(weeks=1)
        elif period_type == 'month':
            start = end - relativedelta(months=1)
        else:
            start = end - relativedelta(years=1)
        return start, end

    def get_tracking_stats(self, user, start, end):
        return DailyTracking.objects.filter(
            user=user, date__range=[start, end], active=True
        ).aggregate(
            avg_water=Avg('water_ml'),
            avg_steps=Avg('steps'),
            avg_sleep=Avg('sleep_hours'),
            avg_weight=Avg('weight_kg'),
        )

    def get_workout_stats(self, user, start, end):
        agg = WorkoutSession.objects.filter(user=user, session_date__range=[start, end], active=True, status='done'
           ).aggregate(total_min=Sum('duration_min'),total_cal=Sum('calories_burned'),)
        return {
            'total_workout_min': agg['total_min'] or 0,
            'total_cal_burned':  agg['total_cal'] or 0,
        }

    def calculate_bmi(self, user, avg_weight):
        try:
            profile = user.health_profile
            if avg_weight and profile.height_cm:
                h = float(profile.height_cm) / 100
                return round(float(avg_weight) / (h * h), 2)
            return profile.bmi
        except Exception:
            return None

    def create(self, request):
        s = serializers.GenerateReportSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        period_type = s.validated_data['period_type']
        user = request.user

        start, end      = self.get_report_period(period_type)
        tracking_stats  = self.get_tracking_stats(user, start, end)
        workout_stats   = self.get_workout_stats(user, start, end)
        avg_bmi         = self.calculate_bmi(user, tracking_stats['avg_weight'])

        report = HealthReport.objects.create(
            user=user,
            period_type=period_type,
            period_start=start,
            period_end=end,
            avg_bmi=avg_bmi,
            avg_water_ml=int(tracking_stats['avg_water'] or 0),
            avg_steps=int(tracking_stats['avg_steps'] or 0),
            avg_sleep_hours=tracking_stats['avg_sleep'],
            **workout_stats,
        )

        return Response(serializers.HealthReportDetailSerializer(report).data, status=status.HTTP_201_CREATED)
