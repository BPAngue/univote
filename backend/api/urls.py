from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import ElectionViewSet, login_view, me_view

router = DefaultRouter()
router.register(r"elections", ElectionViewSet, basename="election")

urlpatterns = [
    path("login/", login_view),
    path("me/", me_view),
    path("", include(router.urls)),
]
