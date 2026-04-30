from rest_framework import serializers

from .models import Election


class ElectionSerializer(serializers.ModelSerializer):
    is_voting_open = serializers.BooleanField(read_only=True)
    has_started = serializers.BooleanField(read_only=True)
    state = serializers.CharField(read_only=True)

    class Meta:
        model = Election
        fields = [
            "id",
            "name",
            "description",
            "start_datetime",
            "end_datetime",
            "status",
            "state",
            "published_at",
            "created_at",
            "updated_at",
            "created_by",
            "is_voting_open",
            "has_started",
        ]
        read_only_fields = [
            "id",
            "status",
            "state",
            "published_at",
            "created_at",
            "updated_at",
            "created_by",
            "is_voting_open",
            "has_started",
        ]

    def validate(self, attrs):
        start = attrs.get("start_datetime", getattr(self.instance, "start_datetime", None))
        end = attrs.get("end_datetime", getattr(self.instance, "end_datetime", None))

        if start is None or end is None:
            return attrs

        if end <= start:
            raise serializers.ValidationError(
                {"end_datetime": "End must be after start."}
            )

        min_duration = 5 * 60
        if (end - start).total_seconds() < min_duration:
            raise serializers.ValidationError(
                {"end_datetime": "Voting period must be at least 5 minutes long."}
            )

        return attrs
