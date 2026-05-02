import csv
import io

from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User, Voter, Candidate, Admin, Auditor, Election
from .permissions import (
    CannotVoteUntilPasswordChanged,
    IsAdminOrReadOnly,
    IsVoterRole,
)
from .serializers import CandidateSerializer, ElectionSerializer

def get_user_role(user):
    """Resolve the canonical role for an authenticated user.

    The order matters: a user who is both a Voter and a Candidate is
    surfaced as a Candidate (since candidates have stricter rules).
    """
    if Admin.objects.filter(user=user).exists():
        return "admin"
    if Auditor.objects.filter(user=user).exists():
        return "auditor"
    if Candidate.objects.filter(voter__user=user).exists():
        return "candidate"
    if Voter.objects.filter(user=user).exists():
        return "voter"
    return "unknown"


# Create your views here.
@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    email = request.data.get('email')
    password = request.data.get('password')

    user = authenticate(email=email, password=password)

    if user is None:
        return Response({ "message": "Invalid credentials" }, status=400)

    role = get_user_role(user)

    # JWT Token Generation
    refresh = RefreshToken.for_user(user)

    return Response({
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "user_id": user.id,
        "email": user.email,
        "role": role,
        "must_change_password": user.must_change_password,
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me_view(request):
    """Return the authenticated user's profile and canonical role.

    The frontend uses this as the source of truth for route protection
    so that role information cannot be spoofed via localStorage.
    """
    user = request.user
    return Response({
        "id": user.id,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "role": get_user_role(user),
        "must_change_password": user.must_change_password,
    })


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def change_password_view(request):
    """Set a new password after first login (CSV voters start with student number)."""
    user = request.user
    current = (request.data.get("current_password") or "").strip()
    new_pw = (request.data.get("new_password") or "").strip()
    confirm = (request.data.get("new_password_confirm") or "").strip()

    if not user.check_password(current):
        return Response(
            {"current_password": ["Current password is incorrect."]},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if new_pw != confirm:
        return Response(
            {"new_password_confirm": ["New passwords do not match."]},
            status=status.HTTP_400_BAD_REQUEST,
        )

    voter = Voter.objects.filter(user=user).first()
    if voter and new_pw == voter.student_number:
        return Response(
            {
                "new_password": [
                    "You cannot use your student number as your new password."
                ]
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        validate_password(new_pw, user=user)
    except ValidationError as exc:
        return Response(
            {"new_password": list(exc.messages)},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user.set_password(new_pw)
    user.must_change_password = False
    user.save(update_fields=["password", "must_change_password"])

    return Response({"detail": "Password updated successfully."})


class ElectionViewSet(viewsets.ModelViewSet):
    """
    CRUD for elections plus convenience actions:

      GET  /api/elections/              - list all elections
      POST /api/elections/              - create a new election (status=draft)
      GET  /api/elections/{id}/         - retrieve one
      PATCH /api/elections/{id}/        - update fields (admin only)
      DELETE /api/elections/{id}/       - delete (admin only)
      GET  /api/elections/active/       - currently published election (or 204)
      POST /api/elections/{id}/publish/   - mark this election as published
      POST /api/elections/{id}/unpublish/ - revert to draft (only if no votes yet)
    """

    queryset = Election.objects.all()
    serializer_class = ElectionSerializer
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=False, methods=["get"], permission_classes=[IsAuthenticated])
    def active(self, request):
        election = (
            Election.objects.filter(status=Election.Status.PUBLISHED)
            .order_by("-published_at", "-created_at")
            .first()
        )
        if election is None:
            return Response(status=status.HTTP_204_NO_CONTENT)
        return Response(self.get_serializer(election).data)

    @action(detail=True, methods=["post"])
    def publish(self, request, pk=None):
        election = self.get_object()

        Election.objects.filter(status=Election.Status.PUBLISHED).exclude(
            pk=election.pk
        ).update(status=Election.Status.ARCHIVED)

        election.status = Election.Status.PUBLISHED
        election.published_at = timezone.now()
        election.save(update_fields=["status", "published_at", "updated_at"])

        return Response(self.get_serializer(election).data)

    @action(detail=True, methods=["post"])
    def unpublish(self, request, pk=None):
        election = self.get_object()

        if election.state == "ended":
            return Response(
                {
                    "detail": "This election has already ended. "
                              "Archive it instead to start a new one."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        if election.state == "ongoing":
            return Response(
                {"detail": "Cannot unpublish an election while voting is in progress."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        election.status = Election.Status.DRAFT
        election.published_at = None
        election.save(update_fields=["status", "published_at", "updated_at"])

        return Response(self.get_serializer(election).data)

    @action(detail=True, methods=["post"])
    def archive(self, request, pk=None):
        election = self.get_object()

        if election.status == Election.Status.ARCHIVED:
            return Response(
                {"detail": "Election is already archived."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        election.status = Election.Status.ARCHIVED
        election.save(update_fields=["status", "updated_at"])

        return Response(self.get_serializer(election).data)


def _get_published_election():
    """Return the most recently published election, or None.

    Includes scheduled, in-window, and ended-but-not-archived phases.
    Use this for admin-side candidate CRUD tied to the published cycle.
    """
    return (
        Election.objects.filter(status=Election.Status.PUBLISHED)
        .order_by("-published_at", "-created_at")
        .first()
    )


def _get_votable_election():
    """Return the published election voters may cast ballots in now, or None.

    Matches ``Election.is_voting_open``: published and current time within
    ``[start_datetime, end_datetime]``.
    """
    now = timezone.now()
    return (
        Election.objects.filter(
            status=Election.Status.PUBLISHED,
            start_datetime__lte=now,
            end_datetime__gte=now,
        )
        .order_by("-published_at", "-created_at")
        .first()
    )


@api_view(["GET"])
@permission_classes(
    [
        IsAuthenticated,
        CannotVoteUntilPasswordChanged,
        IsVoterRole,
    ]
)
def ballot_session_view(request):
    """Return this voter's persistent public ID (generated once) and ballot data.

    GET /api/voters/ballot-session/

    Ensures ``Voter.voter_public_id`` is set, then returns election and
    candidates only while voting is open (published and within the voting
    window). Scheduled or ended published elections yield ``election: null``
    and no candidates.
    """
    voter = Voter.objects.filter(user=request.user).first()
    if voter is None:
        return Response(
            {"detail": "Only registered voters may access the ballot."},
            status=status.HTTP_403_FORBIDDEN,
        )
    voter.ensure_voter_public_id()

    election = _get_votable_election()
    election_data = None
    candidates_data = []
    if election is not None:
        election_data = ElectionSerializer(election).data
        qs = (
            Candidate.objects.select_related("voter__user", "election")
            .filter(election=election)
            .order_by("position", "voter__user__last_name")
        )
        candidates_data = CandidateSerializer(qs, many=True).data

    return Response(
        {
            "voter_public_id": str(voter.voter_public_id),
            "election": election_data,
            "candidates": candidates_data,
        }
    )


class CandidateViewSet(viewsets.ModelViewSet):
    """
    CRUD for candidates of the currently published election.

      GET    /api/candidates/         - list candidates of the published election
      POST   /api/candidates/         - add a candidate to the published election
      GET    /api/candidates/{id}/    - retrieve one
      PATCH  /api/candidates/{id}/    - update fields (admin only)
      DELETE /api/candidates/{id}/    - remove a candidate (admin only)

    The list/create endpoints require a published election to exist.
    Listing returns candidates filtered to that active election; create
    automatically associates the candidate with it.
    """

    serializer_class = CandidateSerializer
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]

    def get_queryset(self):
        published = _get_published_election()
        if published is None:
            return Candidate.objects.none()
        return (
            Candidate.objects.select_related("voter__user", "election")
            .filter(election=published)
        )

    def create(self, request, *args, **kwargs):
        published = _get_published_election()
        if published is None:
            return Response(
                {"detail": "No published election. Publish an election before adding candidates."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if published.state == "ended":
            return Response(
                {"detail": "Cannot add candidates after voting has ended."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return super().create(request, *args, **kwargs)

    def perform_create(self, serializer):
        published = _get_published_election()
        serializer.save(election=published)


class VoterCsvUploadView(APIView):
    """
    POST /api/voters/upload-csv/

    Accepts a multipart upload with a single field named ``file`` containing a
    CSV file.  The CSV must have a header row with these columns (case-
    insensitive; extra columns are ignored):

        first_name, last_name, student_number, email

    For each row the endpoint:
    - Skips the row if a Voter with that student_number already exists.
    - Creates a User + Voter pair otherwise. The initial password is the
      student_number; ``must_change_password`` is set so the voter must pick
      a new password (via ``POST /api/change-password/``) before voting.

    Returns a JSON summary:
        {
            "created": <int>,
            "skipped": <int>,
            "errors": [{"row": <int>, "reason": "<str>"}, ...]
        }
    """

    parser_classes = [MultiPartParser]
    permission_classes = [IsAuthenticated]

    REQUIRED_COLUMNS = {"first_name", "last_name", "student_number", "email"}

    def post(self, request, *args, **kwargs):
        uploaded = request.FILES.get("file")
        if uploaded is None:
            return Response(
                {"detail": "No file provided. Send the CSV as a 'file' field."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not uploaded.name.lower().endswith(".csv"):
            return Response(
                {"detail": "Only .csv files are accepted."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            text = io.TextIOWrapper(uploaded, encoding="utf-8-sig", errors="replace")
            reader = csv.DictReader(text)
        except Exception as exc:
            return Response(
                {"detail": f"Could not read file: {exc}"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if reader.fieldnames is None:
            return Response(
                {"detail": "The CSV file appears to be empty."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        normalised_headers = {h.strip().lower() for h in reader.fieldnames}
        missing = self.REQUIRED_COLUMNS - normalised_headers
        if missing:
            return Response(
                {
                    "detail": (
                        f"Missing required column(s): {', '.join(sorted(missing))}. "
                        "Expected: first_name, last_name, student_number, email."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        created_count = 0
        skipped_count = 0
        errors = []

        for raw_row_num, row in enumerate(reader, start=2):
            # Normalise keys to lowercase without surrounding whitespace
            row = {k.strip().lower(): (v or "").strip() for k, v in row.items()}

            first_name = row.get("first_name", "")
            last_name = row.get("last_name", "")
            student_number = row.get("student_number", "")
            email = row.get("email", "")

            if not first_name or not last_name or not student_number or not email:
                errors.append(
                    {
                        "row": raw_row_num,
                        "reason": (
                            "first_name, last_name, student_number, and email "
                            "are all required in each row."
                        ),
                    }
                )
                continue

            email = User.objects.normalize_email(email)

            if Voter.objects.filter(student_number=student_number).exists():
                skipped_count += 1
                continue

            if User.objects.filter(email=email).exists():
                errors.append(
                    {
                        "row": raw_row_num,
                        "reason": f"A user with email '{email}' already exists.",
                    }
                )
                continue

            try:
                user = User.objects.create_user(
                    email=email,
                    password=student_number,
                    first_name=first_name,
                    last_name=last_name,
                    must_change_password=True,
                )
                Voter.objects.create(user=user, student_number=student_number)
                created_count += 1
            except Exception as exc:
                errors.append({"row": raw_row_num, "reason": str(exc)})

        return Response(
            {"created": created_count, "skipped": skipped_count, "errors": errors},
            status=status.HTTP_200_OK,
        )