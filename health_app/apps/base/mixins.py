from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response

from apps.accounts.models import UserExpertConnection


class SoftDeleteMixin:
    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.active = False
        instance.save()
        return Response(status=status.HTTP_204_NO_CONTENT)


class PartialUpdateMixin:
    def partial_update(self, request, *args, **kwargs):
        instance = self.get_object()
        s = self.get_serializer(instance, data=request.data, partial=True)
        s.is_valid(raise_exception=True)
        instance = s.save()
        return Response(self.get_serializer(instance).data, status=status.HTTP_200_OK)


class ExpertPlanMixin:
    def get_expert_queryset(self, queryset):
        user = self.request.user
        if user.role == 'expert':
            own    = queryset.filter(user=user, active=True)
            client = queryset.filter(expert__user=user, active=True)
            return (own | client).distinct()
        return queryset.filter(user=user, active=True)

    def resolve_owner_kwargs(self, validated_data):
        user = self.request.user
        if user.role == 'expert' and 'user' in validated_data:
            client = validated_data['user']
            connected = UserExpertConnection.objects.filter(
                user=client, expert=user.expert_profile, status='active'
            ).exists()
            if not connected:
                raise PermissionDenied('Bạn chưa kết nối với người dùng này.')
            return {'user': client, 'expert': user.expert_profile}
        return {'user': user}
