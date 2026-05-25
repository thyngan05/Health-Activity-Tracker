from rest_framework import viewsets, generics, permissions, status
from rest_framework.response import Response

from apps.base.mixins import SoftDeleteMixin, PartialUpdateMixin
from .models import HealthJournal
from . import serializers


class HealthJournalViewSet(PartialUpdateMixin,
                           viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return HealthJournal.objects.filter(user=self.request.user, active=True).select_related('session')

    def get_serializer_class(self):
        if self.action in ['retrieve', 'create', 'partial_update']:
            return serializers.HealthJournalDetailSerializer
        return serializers.HealthJournalListSerializer

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    def create(self, request):
        s = serializers.HealthJournalDetailSerializer(data=request.data, context={'request': request})
        s.is_valid(raise_exception=True)
        journal = s.save(user=request.user)
        return Response(
            serializers.HealthJournalDetailSerializer(journal, context={'request': request}).data,
            status=status.HTTP_201_CREATED
        )
