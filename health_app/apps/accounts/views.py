import random
from django.core.cache import cache
from django.core.mail import send_mail
from django.conf import settings as django_settings
from rest_framework import viewsets, generics, status, parsers, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import User, ExpertProfile, UserExpertConnection
from . import serializers
from .perms import IsExpert
from apps.notifications.models import Notification


class UserViewSet(viewsets.ViewSet, generics.ListAPIView):
    queryset = User.objects.filter(is_active=True)
    serializer_class = serializers.UserSerializer
    parser_classes = [parsers.MultiPartParser, parsers.JSONParser]

    def get_permissions(self):
        if self.action == 'list':
            return [permissions.IsAdminUser()]
        return [permissions.IsAuthenticated()]
    #Xem hồ sơ của chính mình và cập nhập hồ sơ
    @action(methods=['get', 'patch'], url_path='current-user', detail=False)
    def current_user(self, request):
        u = request.user
        if request.method == 'PATCH':
            s = serializers.SimpleUserSerializer(u, data=request.data, partial=True)
            s.is_valid(raise_exception=True)
            u = s.save()
        return Response(serializers.UserSerializer(u).data, status=status.HTTP_200_OK)# trả lại 1 User đầy đủ để Cho Mobile biết 

    @action(methods=['patch'], url_path='current-user/change-password', detail=False,permission_classes=[permissions.IsAuthenticated])
    def change_password(self, request):
        s = serializers.UserChangePasswordSerializer(data=request.data, context={'user': request.user})
        s.is_valid(raise_exception=True)
        s.save()
        return Response({'message': 'Đổi mật khẩu thành công.'}, status=status.HTTP_200_OK)


class RegisterView(generics.CreateAPIView):
    serializer_class = serializers.UserSerializer
    permission_classes = [permissions.AllowAny]
    parser_classes = [parsers.MultiPartParser]


class ForgotPasswordView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        s = serializers.ForgotPasswordSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        email = s.validated_data['email']

        try:
            User.objects.get(email=email, is_active=True)
        except User.DoesNotExist:
            return Response({'error': 'Email không tồn tại trong hệ thống.'}, status=status.HTTP_404_NOT_FOUND)

        otp = str(random.randint(100000, 999999))
        cache.set(f'password_reset_otp:{email}', otp, timeout=600)

        send_mail(
            subject='[HealthTrack] Mã xác thực đặt lại mật khẩu',
            message=f'Mã OTP của bạn là: {otp}\nMã có hiệu lực trong 10 phút. Không chia sẻ mã này với ai.',
            from_email=django_settings.DEFAULT_FROM_EMAIL,
            recipient_list=[email],
            fail_silently=False,
        )
        return Response({'message': 'OTP đã được gửi đến email của bạn.'}, status=status.HTTP_200_OK)


class ResetPasswordView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        s = serializers.ResetPasswordSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        email = s.validated_data['email']
        otp = s.validated_data['otp']
        new_password = s.validated_data['new_password']

        stored_otp = cache.get(f'password_reset_otp:{email}')
        if not stored_otp or stored_otp != otp:
            return Response({'error': 'Mã OTP không hợp lệ hoặc đã hết hạn.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(email=email, is_active=True)
        except User.DoesNotExist:
            return Response({'error': 'Email không tồn tại.'}, status=status.HTTP_404_NOT_FOUND)

        user.set_password(new_password)
        user.save()
        cache.delete(f'password_reset_otp:{email}')
        return Response({'message': 'Đặt lại mật khẩu thành công.'}, status=status.HTTP_200_OK)



class ExpertProfileViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = serializers.ExpertProfileSerializer

    def get_queryset(self):
        qs = ExpertProfile.objects.filter(active=True).select_related('user')
        q         = self.request.query_params.get('q')
        specialty = self.request.query_params.get('specialty')
        if q:
            qs = qs.filter(specialty__icontains=q)
        if specialty:
            qs = qs.filter(specialty__icontains=specialty)
        if self.request.user.is_authenticated:
            qs = qs.exclude(user=self.request.user)
        return qs

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return serializers.ExpertProfileDetailSerializer
        if self.action == 'current_expert':
            return serializers.ExpertProfileMeSerializer
        return serializers.ExpertProfileSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        if self.action == 'current_expert':
            return [IsExpert()]
        return [permissions.IsAuthenticated()]

    @action(methods=['post'], url_path='connect', detail=True)
    def connect(self, request, pk=None):
        expert = self.get_object()
        if expert.user == request.user:
            return Response({'error': 'Không thể kết nối với chính mình.'}, status=status.HTTP_400_BAD_REQUEST)
        conn, created = UserExpertConnection.objects.get_or_create(
            user=request.user,
            expert=expert,
            defaults={'status': 'pending', 'note': request.data.get('note')}
        )
        if created:
            return Response(serializers.UserExpertConnectionSerializer(conn).data, status=status.HTTP_201_CREATED)
        return Response(serializers.UserExpertConnectionSerializer(conn).data, status=status.HTTP_200_OK)

    @action(methods=['get', 'patch'], url_path='me', detail=False)
    def current_expert(self, request):
        profile = request.user.expert_profile
        if request.method == 'PATCH':
            s = serializers.ExpertProfileMeSerializer(profile, data=request.data, partial=True)
            s.is_valid(raise_exception=True)
            profile = s.save()
        return Response(serializers.ExpertProfileMeSerializer(profile).data, status=status.HTTP_200_OK)


class UserExpertConnectionViewSet(viewsets.ViewSet, generics.ListAPIView):
    serializer_class = serializers.UserExpertConnectionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'expert':
            return UserExpertConnection.objects.filter(expert__user=user, active=True).select_related('user')
        return UserExpertConnection.objects.filter(user=user, active=True).select_related('expert__user')
    
    def partial_update(self, request, pk=None):
        conn = self.get_object()
        old_status = conn.status
        s = serializers.UserExpertConnectionSerializer(conn, data=request.data, partial=True, context={'request': request})
        s.is_valid(raise_exception=True)
        conn = s.save()

        # Tạo notification khi expert chấp nhận kết nối
        if old_status == 'pending' and conn.status == 'active':
            expert_name = conn.expert.user.full_name or conn.expert.user.username
            Notification.objects.create(
                user=conn.user,
                type='expert',
                title='Chuyen gia da chap nhan ket noi',
                body=f'Chuyen gia {expert_name} da chap nhan yeu cau ket noi cua ban. Ban co the bat dau nhan tin ngay.',
            )

        return Response(s.data, status=status.HTTP_200_OK)

    @action(methods=['get', 'post'], detail=True, url_path='messages')
    def chat_messages(self, request, pk=None):
        connection = self.get_object()
        if request.method == 'GET':
            messages = connection.messages.filter(active=True).order_by('created_date')
            return Response(serializers.ChatMessageSerializer(messages, many=True).data, status=status.HTTP_200_OK)
        s = serializers.ChatMessageSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        s.save(connection=connection, sender=request.user)
        return Response(s.data, status=status.HTTP_201_CREATED)
