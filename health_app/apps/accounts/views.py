from rest_framework import viewsets, generics, status, parsers, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import User, ExpertProfile, UserExpertConnection
from . import serializers
from .perms import IsExpert

class UserViewSet(viewsets.ViewSet, generics.ListAPIView, generics.CreateAPIView):
    queryset = User.objects.filter(is_active=True)
    serializer_class = serializers.UserSerializer
    parser_classes = [parsers.MultiPartParser]

    def get_permissions(self):
        if self.action == 'list':
            return [permissions.IsAdminUser()]
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    @action(methods=['get', 'patch'], url_path='current-user', detail=False,
            permission_classes=[permissions.IsAuthenticated])
    def current_user(self, request):
        u = request.user
        if request.method == 'PATCH':
            s = serializers.SimpleUserSerializer(u, data=request.data, partial=True)
            s.is_valid(raise_exception=True)
            u = s.save()
        return Response(serializers.UserSerializer(u).data, status=status.HTTP_200_OK)

    @action(methods=['patch'], url_path='current-user/change-password', detail=False,permission_classes=[permissions.IsAuthenticated])
    def change_password(self, request):
        s = serializers.UserChangePasswordSerializer(data=request.data, context={'user': request.user})
        s.is_valid(raise_exception=True)
        s.save()
        return Response({'message': 'Đổi mật khẩu thành công.'}, status=status.HTTP_200_OK)


class ExpertProfileViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ExpertProfile.objects.filter(active=True).select_related('user')
    serializer_class = serializers.ExpertProfileSerializer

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
        conn, created = UserExpertConnection.objects.get_or_create(
            user=request.user,
            expert=self.get_object(),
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
            return UserExpertConnection.objects.filter(expert__user=user, active=True)
        return UserExpertConnection.objects.filter(user=user, active=True)
    
    def partial_update(self, request, pk=None):
        conn = self.get_object()
        s = serializers.UserExpertConnectionSerializer(conn, data=request.data, partial=True, context={'request': request})
        s.is_valid(raise_exception=True)
        s.save()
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
