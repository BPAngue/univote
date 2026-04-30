from django.contrib.auth import authenticate
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Voter, Candidate, Admin, Auditor, Election
from .permissions import IsAdminOrReadOnly
from .serializers import ElectionSerializer

# Create your views here.
@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    email = request.data.get('email')
    password = request.data.get('password')

    user = authenticate(email=email, password=password)

    if user is None:
        return Response({ "message": "Invalid credentials" }, status=400)
    
    # Role checking
    role = None

    if Admin.objects.filter(user=user).exists():
        role = "admin"

    elif Auditor.objects.filter(user=user).exists():
        role = "auditor"

    elif Candidate.objects.filter(voter__user=user).exists():
        role = "candidate"

    elif Voter.objects.filter(user=user).exists():
        role = "voter"

    else:
        role = "unknown"

    # JWT Token Generation
    refresh = RefreshToken.for_user(user)

    return Response({
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "user_id": user.id,
        "email": user.email,
        "role": role
    })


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