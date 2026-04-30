from rest_framework import serializers

from .models import Candidate, Election, User, Voter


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


class CandidateSerializer(serializers.ModelSerializer):
    """Serializer for Candidate.

    Inputs (write):
        first_name, last_name, student_number, alias, party, position, description

    Outputs (read):
        Same fields plus voter_id, full_name, email, election (id), created_at, updated_at.

    On create, looks up the Voter by student_number; if missing, creates a
    User + Voter pair (with an auto-generated email and unusable password —
    the candidate is expected to receive an account separately).
    """

    voter_id = serializers.IntegerField(source="voter.pk", read_only=True)
    # Not on Candidate model — read path is built in to_representation from voter.user / voter.
    first_name = serializers.CharField(max_length=100, write_only=True)
    last_name = serializers.CharField(max_length=100, write_only=True)
    student_number = serializers.CharField(max_length=50, write_only=True)
    full_name = serializers.SerializerMethodField()
    email = serializers.EmailField(read_only=True)

    class Meta:
        model = Candidate
        fields = [
            "voter_id",
            "first_name",
            "last_name",
            "student_number",
            "full_name",
            "email",
            "alias",
            "party",
            "position",
            "description",
            "election",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "voter_id",
            "full_name",
            "email",
            "election",
            "created_at",
            "updated_at",
        ]

    def get_full_name(self, obj):
        first = obj.voter.user.first_name or ""
        last = obj.voter.user.last_name or ""
        return f"{first} {last}".strip()

    def to_representation(self, instance):
        rep = super().to_representation(instance)
        rep["first_name"] = instance.voter.user.first_name
        rep["last_name"] = instance.voter.user.last_name
        rep["student_number"] = instance.voter.student_number
        rep["email"] = instance.voter.user.email
        return rep

    def validate_position(self, value):
        if not value:
            raise serializers.ValidationError("Position is required.")
        return value

    def create(self, validated_data):
        first_name = validated_data.pop("first_name", "").strip()
        last_name = validated_data.pop("last_name", "").strip()
        student_number = validated_data.pop("student_number", "").strip()

        if not first_name:
            raise serializers.ValidationError({"first_name": "First name is required."})
        if not last_name:
            raise serializers.ValidationError({"last_name": "Last name is required."})
        if not student_number:
            raise serializers.ValidationError(
                {"student_number": "Student number is required."}
            )

        voter = Voter.objects.filter(student_number=student_number).first()
        if voter is None:
            email = f"{student_number}@up.edu.ph"
            if User.objects.filter(email=email).exists():
                raise serializers.ValidationError(
                    {"student_number": "A user with this student number already exists."}
                )
            user = User.objects.create_user(
                email=email,
                password=None,
                first_name=first_name,
                last_name=last_name,
            )
            voter = Voter.objects.create(user=user, student_number=student_number)
        else:
            user = voter.user
            if first_name and user.first_name != first_name:
                user.first_name = first_name
            if last_name and user.last_name != last_name:
                user.last_name = last_name
            user.save()

        if Candidate.objects.filter(voter=voter).exists():
            raise serializers.ValidationError(
                {"student_number": "This voter is already registered as a candidate."}
            )

        return Candidate.objects.create(voter=voter, **validated_data)
