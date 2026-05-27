from rest_framework import serializers

from apps.workout.models import WorkoutSession
from apps.workout.serializers import WorkoutSessionListSerializer
from .models import HealthJournal


class HealthJournalListSerializer(serializers.ModelSerializer):
    class Meta:
        model  = HealthJournal
        fields = ['id', 'entry_date', 'mood', 'energy_level', 'content']


class HealthJournalDetailSerializer(HealthJournalListSerializer):
    session_id = serializers.PrimaryKeyRelatedField(
        queryset=WorkoutSession.objects.filter(active=True),
        source='session',
        required=False,
        allow_null=True,
        write_only=True,
    )

    class Meta:
        model  = HealthJournalListSerializer.Meta.model
        fields = HealthJournalListSerializer.Meta.fields + ['content', 'session_id', 'created_date']

    def validate_session_id(self, value):
        if value and value.user != self.context['request'].user:
            raise serializers.ValidationError("Session không hợp lệ.")
        return value

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if instance.session:
            data['session'] = WorkoutSessionListSerializer(instance.session).data
        return data
