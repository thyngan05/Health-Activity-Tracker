from rest_framework import serializers

from apps.accounts.models import User
from .models import Reminder


class ReminderListSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Reminder
        fields = ['id', 'type', 'title', 'remind_time', 'repeat_days', 'active']


class ReminderDetailSerializer(ReminderListSerializer):
    user_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role=User.Role.USER),
        source='user',
        write_only=True,
        required=False,
    )

    class Meta:
        model  = ReminderListSerializer.Meta.model
        fields = ReminderListSerializer.Meta.fields + ['user_id', 'created_date']
