from rest_framework import viewsets, generics, permissions, status
from rest_framework.response import Response

from apps.base.mixins import PartialUpdateMixin
from .models import Reminder
from . import serializers


class ReminderViewSet(PartialUpdateMixin,
                      viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # partial_update/retrieve/destroy cần truy cập cả reminder đang tắt
        if self.action in ('partial_update', 'retrieve', 'destroy'):
            return Reminder.objects.filter(user=self.request.user)
        queryset = Reminder.objects.filter(user=self.request.user, active=True)
        type_ = self.request.query_params.get('type')
        if type_:
            queryset = queryset.filter(type=type_)
        return queryset

    def get_serializer_class(self):
        if self.action in ['retrieve', 'create', 'partial_update']:
            return serializers.ReminderDetailSerializer
        return serializers.ReminderListSerializer

    def destroy(self, request, *args, **kwargs):
        self.get_object().delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    def create(self, request):
        s = serializers.ReminderDetailSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        reminder = s.save(user=request.user)
        return Response(serializers.ReminderDetailSerializer(reminder).data, status=status.HTTP_201_CREATED)
