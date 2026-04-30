from rest_framework.permissions import BasePermission, SAFE_METHODS

from .models import Admin


class IsAdmin(BasePermission):
    """Allows access only to users registered as Admin."""

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        return Admin.objects.filter(user=user).exists()


class IsAdminOrReadOnly(BasePermission):
    """Read access for any authenticated user; write access only for Admins."""

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if request.method in SAFE_METHODS:
            return True
        return Admin.objects.filter(user=user).exists()
