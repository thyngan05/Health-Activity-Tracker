from django.db.models import Q
from rest_framework import viewsets, generics, permissions, status
from rest_framework.response import Response

from apps.base.mixins import ExpertPlanMixin, PartialUpdateMixin
from .models import Reminder
from . import serializers


class ReminderViewSet(ExpertPlanMixin, PartialUpdateMixin,
                      viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'expert':
            base = Reminder.objects.filter(Q(user=user) | Q(expert__user=user))
        else:
            base = Reminder.objects.filter(user=user)

        # partial_update / retrieve / destroy cần truy cập cả reminder đang tắt
        if self.action in ('partial_update', 'retrieve', 'destroy'):
            return base

        result = base.filter(active=True)

        # Expert lọc theo client cụ thể: ?user_id=<id>
        user_id = self.request.query_params.get('user_id')
        if user_id and user.role == 'expert':
            result = result.filter(user_id=user_id)

        type_ = self.request.query_params.get('type')
        if type_:
            result = result.filter(type=type_)

        return result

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
        reminder = s.save(**self.resolve_owner_kwargs(s.validated_data))
        return Response(serializers.ReminderDetailSerializer(reminder).data, status=status.HTTP_201_CREATED)
