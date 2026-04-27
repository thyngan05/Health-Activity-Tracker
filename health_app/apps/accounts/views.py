from rest_framework import viewsets,generics, status, parsers, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import User,ExpertProfile
from . import serializers

class UserViewSet(viewsets.ViewSet, generics.ListAPIView, generics.CreateAPIView):
    queryset = User.objects.filter(is_active=True)
    serializer_class = serializers.UserSerializer
    parser_classes = [parsers.MultiPartParser]

    def get_permissions(self):
        if self.action == 'list':
            return [permissions.IsAdminUser()]
        if self.action in ['create']:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    @action(methods=['get', 'patch'], url_path='current-user', detail=False, permission_classes=[permissions.IsAuthenticated])
    def current_user(self, request):
        u = request.user
        if request.method.__eq__('PATCH'):
            s = serializers.SimpleUserSerializer(u, data=request.data)
            s.is_valid(raise_exception=True)
            u = s.save()

        return Response(serializers.UserSerializer(u).data, status=status.HTTP_200_OK)
    @action(methods=['post'], url_path='current-user/change-password', detail=False, permission_classes=[permissions.IsAuthenticated])
    def change_password(self, request):
        s = serializers.UserChangePasswordSerializer(data=request.data, context={'user': request.user})
        s.is_valid(raise_exception=True)
        s.save()
        return Response({'message': 'Đổi mật khẩu thành công.'}, status=status.HTTP_200_OK)


class ExpertProfileViewSet(viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    queryset = ExpertProfile.objects.filter(active=True)

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return serializers.ExpertProfileDetailSerializer
        return serializers.ExpertProfileSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]
    
    @action(methods=['patch','get'],url_path='me',detail=False,permission_classes=[permissions.IsAuthenticated])
    def current_expert(self,request):
        profile = request.user.expert_profile
        if request.method == 'PATCH':
            s = serializers.ExpertProfileDetailSerializer(profile,data=request.data,partial=True )
            s.is_valid(raise_exception=True)
            profile=s.save()
        return Response(serializers.ExpertProfileDetailSerializer(profile).data,status=status.HTTP_200_OK)
            
