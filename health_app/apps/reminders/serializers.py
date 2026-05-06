from rest_framework import serializers

from .models import Reminder


class ReminderListSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Reminder
        fields = ['id', 'type', 'title', 'remind_time', 'repeat_days', 'active']


class ReminderDetailSerializer(ReminderListSerializer):
    class Meta:
        model  = ReminderListSerializer.Meta.model
        fields = ReminderListSerializer.Meta.fields + ['created_date']
