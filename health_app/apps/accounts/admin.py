from django.contrib import admin
from django.utils.html import mark_safe

from apps.base.admin import my_admin_site
from .models import User, ExpertProfile, UserExpertConnection, ChatMessage


class UserAdmin(admin.ModelAdmin):
    list_display   = ['email', 'full_name', 'role', 'is_active', 'date_joined']
    list_filter    = ['role', 'is_active']
    search_fields  = ['email', 'full_name', 'username']
    readonly_fields = ['avatar_preview', 'date_joined', 'last_login']
    fieldsets = [
        ('Tài khoản', {'fields': ['email', 'username', 'password', 'role', 'is_active']}),
        ('Thông tin', {'fields': ['full_name', 'phone', 'avatar', 'avatar_preview']}),
        ('Thời gian',  {'fields': ['date_joined', 'last_login']}),
    ]

    def avatar_preview(self, obj):
        if obj.avatar:
            return mark_safe(f'<img src="{obj.avatar.url}" width="80" height="80" style="border-radius:50%;object-fit:cover"/>')
        return '—'
    avatar_preview.short_description = 'Ảnh đại diện'


class ExpertProfileAdmin(admin.ModelAdmin):
    list_display  = ['user', 'specialty', 'years_experience', 'rating', 'is_available']
    list_filter   = ['is_available', 'specialty']
    search_fields = ['user__email', 'user__full_name', 'specialty']


class UserExpertConnectionAdmin(admin.ModelAdmin):
    list_display  = ['user', 'expert', 'status', 'created_date']
    list_filter   = ['status']
    search_fields = ['user__email', 'expert__user__email']


class ChatMessageAdmin(admin.ModelAdmin):
    list_display  = ['sender', 'connection', 'msg_type', 'is_read', 'created_date']
    list_filter   = ['msg_type', 'is_read']
    search_fields = ['sender__email', 'content']


my_admin_site.register(User, UserAdmin)
my_admin_site.register(ExpertProfile, ExpertProfileAdmin)
my_admin_site.register(UserExpertConnection, UserExpertConnectionAdmin)
my_admin_site.register(ChatMessage, ChatMessageAdmin)
