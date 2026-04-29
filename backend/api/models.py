from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager

# Create your models here.

#-------------------------------
# USER
#-------------------------------
class CustomUserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email is required")
        
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save()

        return user
    
    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)

        return self.create_user(email, password, **extra_fields)
    
class User(AbstractUser):
    username = None
    email = models.EmailField(unique=True)

    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    objects = CustomUserManager()

    def __str__(self):
        return self.email
    
#-------------------------------
# FACULTY
#-------------------------------
class Faculty(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, primary_key=True)
    employee_id = models.CharField(max_length=50, unique=True)

    def __str__(self):
        return self.user.email
    
#-------------------------------
# VOTER (STUDENT)
#-------------------------------
class Voter(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, primary_key=True)
    student_number = models.CharField(max_length=50, unique=True)

    def __str__(self):
        return self.user.email
    
#-------------------------------
# CANDIDATE (VOTER)
#-------------------------------
class Candidate(models.Model):
    voter = models.OneToOneField(Voter, on_delete=models.CASCADE, primary_key=True)

    def __str__(self):
        return self.voter.user.email
    
#-------------------------------
# AUDITOR
#-------------------------------
class Auditor(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, primary_key=True)

    def __str__(self):
        return self.user.email
    
#-------------------------------
# ADMIN
#-------------------------------
class Admin(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, primary_key=True)

    def __str__(self):
        return self.user.email