from rest_framework import viewsets, generics, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.base.mixins import PartialUpdateMixin
from .models import HealthProfile, DailyTracking
from . import serializers


class HealthProfileViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    @action(methods=['get', 'patch'], url_path='me', detail=False)
    def me(self, request):
        profile, created = HealthProfile.objects.get_or_create(user=request.user)
        if request.method == 'PATCH':
            s = serializers.HealthProfileDetailSerializer(profile, data=request.data, partial=True)
            s.is_valid(raise_exception=True)
            profile = s.save()
        return Response(serializers.HealthProfileDetailSerializer(profile).data, status=status.HTTP_200_OK)


class DailyTrackingViewSet(PartialUpdateMixin, viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = serializers.DailyTrackingListSerializer

    def get_queryset(self):
        qs = DailyTracking.objects.filter(user=self.request.user, active=True).order_by('-date')
        date = self.request.query_params.get('date')
        if date:
            qs = qs.filter(date=date)
        return qs

    def get_serializer_class(self):
        if self.action in ['retrieve', 'partial_update']:
            return serializers.DailyTrackingDetailSerializer
        return serializers.DailyTrackingListSerializer

    def create(self, request):
        s = serializers.DailyTrackingDetailSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        data = s.validated_data.copy()
        date = data.pop('date')
        tracking, created = DailyTracking.objects.update_or_create(
            user=request.user, date=date, defaults=data
        )
        status_code = status.HTTP_201_CREATED if created else status.HTTP_200_OK
        return Response(serializers.DailyTrackingDetailSerializer(tracking).data, status=status_code)
