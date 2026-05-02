from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    CandidateViewSet,
    ElectionViewSet,
    VoterCsvUploadView,
    ballot_session_view,
    change_password_view,
    login_view,
    me_view,
)

router = DefaultRouter()
router.register(r"elections", ElectionViewSet, basename="election")
router.register(r"candidates", CandidateViewSet, basename="candidate")

urlpatterns = [
    path("login/", login_view),
    path("me/", me_view),
    path("change-password/", change_password_view),
    path("voters/ballot-session/", ballot_session_view),
    path("voters/upload-csv/", VoterCsvUploadView.as_view()),
    path("", include(router.urls)),
]
