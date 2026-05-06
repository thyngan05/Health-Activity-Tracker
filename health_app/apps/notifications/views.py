from rest_framework import viewsets, generics, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.base.mixins import SoftDeleteMixin
from .models import Notification
from . import serializers


class NotificationViewSet(SoftDeleteMixin,
                          viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Notification.objects.filter(user=self.request.user, active=True)
        is_read = self.request.query_params.get('is_read')
        if is_read is not None:
            queryset = queryset.filter(is_read=is_read.lower() == 'true')
        return queryset

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return serializers.NotificationDetailSerializer
        return serializers.NotificationListSerializer

    def partial_update(self, request, pk=None):
        notif = self.get_object()
        notif.is_read = True
        notif.save()
        return Response(serializers.NotificationDetailSerializer(notif).data, status=status.HTTP_200_OK)

    @action(methods=['post'], url_path='mark-all-read', detail=False)
    def mark_all_read(self, request):
        self.get_queryset().filter(is_read=False).update(is_read=True)
        return Response({'message': 'Đã đánh dấu tất cả là đã đọc.'}, status=status.HTTP_200_OK)
