from rest_framework import viewsets, generics, permissions, status
from rest_framework.response import Response

from apps.base.mixins import SoftDeleteMixin, PartialUpdateMixin
from .models import Reminder
from . import serializers


class ReminderViewSet(SoftDeleteMixin, PartialUpdateMixin,
                      viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Reminder.objects.filter(user=self.request.user, active=True)
        type_ = self.request.query_params.get('type')
        if type_:
            queryset = queryset.filter(type=type_)
        return queryset

    def get_serializer_class(self):
        if self.action in ['retrieve', 'create', 'partial_update']:
            return serializers.ReminderDetailSerializer
        return serializers.ReminderListSerializer

    def create(self, request):
        s = serializers.ReminderDetailSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        reminder = s.save(user=request.user)
        return Response(serializers.ReminderDetailSerializer(reminder).data, status=status.HTTP_201_CREATED)
