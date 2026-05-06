from rest_framework import serializers

from .models import Notification


class NotificationListSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Notification
        fields = ['id', 'title', 'type', 'is_read', 'created_date']


class NotificationDetailSerializer(NotificationListSerializer):
    class Meta:
        model  = NotificationListSerializer.Meta.model
        fields = NotificationListSerializer.Meta.fields + ['body']
