from django.contrib.auth import authenticate
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Voter, Candidate, Admin, Auditor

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