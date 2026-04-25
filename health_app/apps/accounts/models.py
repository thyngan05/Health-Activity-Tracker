from django.db import models
from cloudinary.models import CloudinaryField
from django.contrib.auth.models import AbstractUser
from django.core.validators import MinValueValidator, MaxValueValidator

from apps.base.models import BaseModel


class User(AbstractUser):
    class Role(models.TextChoices):
        USER   = 'user',   'User'
        EXPERT = 'expert', 'Expert'

    email     = models.EmailField(unique=True)
    full_name = models.CharField(max_length=100, blank=True)
    phone     = models.CharField(max_length=10, null=True, blank=True)
    avatar    = CloudinaryField(null=True, blank=True)
    role      = models.CharField(max_length=10, choices=Role.choices, default=Role.USER)
    USERNAME_FIELD  = 'email'
    REQUIRED_FIELDS = ['username']

    def __str__(self):
        return self.email


class ExpertProfile(BaseModel):
    user             = models.OneToOneField(User, on_delete=models.CASCADE, related_name='expert_profile')
    specialty        = models.CharField(max_length=100, null=True, blank=True)
    certification    = models.TextField(null=True, blank=True)
    bio              = models.TextField(null=True, blank=True)
    years_experience = models.IntegerField(default=0)
    rating           = models.DecimalField(max_digits=3, decimal_places=1, default=0.0,
                                           validators=[MinValueValidator(0), MaxValueValidator(5)])
    is_available     = models.BooleanField(default=True)

    def __str__(self):
        return f"Expert: {self.user.full_name or self.user.email}"


class UserExpertConnection(BaseModel):
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        ACTIVE  = 'active',  'Active'
        ENDED   = 'ended',   'Ended'

    user     = models.ForeignKey(User, on_delete=models.CASCADE, related_name='expert_connections')
    expert   = models.ForeignKey(ExpertProfile, on_delete=models.CASCADE, related_name='client_connections')
    status   = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    ended_at = models.DateTimeField(null=True, blank=True)
    note     = models.TextField(null=True, blank=True)
    # created_date (kế thừa từ BaseModel) đóng vai trò connected_at

    class Meta:
        unique_together = ('user', 'expert')

    def __str__(self):
        return f"{self.user.email} → {self.expert}"


class ChatMessage(BaseModel):
    class MsgType(models.TextChoices):
        TEXT  = 'text',  'Text'
        IMAGE = 'image', 'Image'
        FILE  = 'file',  'File'

    connection = models.ForeignKey(UserExpertConnection, on_delete=models.CASCADE, related_name='messages')
    sender     = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_messages')
    content    = models.TextField()
    msg_type   = models.CharField(max_length=10, choices=MsgType.choices, default=MsgType.TEXT)
    is_read    = models.BooleanField(default=False)
    # created_date (kế thừa từ BaseModel) đóng vai trò sent_at

    def __str__(self):
        return f"[{self.msg_type}] {self.sender.email}: {self.content[:40]}"
