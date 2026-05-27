from django.utils import timezone
from rest_framework import serializers
from .models import User, ExpertProfile, UserExpertConnection, ChatMessage
#================================================USER=============================================================
class SimpleUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'avatar', 'phone']


class UserSerializer(SimpleUserSerializer):
    class Meta:
        model = SimpleUserSerializer.Meta.model
        fields = SimpleUserSerializer.Meta.fields + ['id', 'username', 'password', 'email', 'full_name', 'phone', 'role']
        extra_kwargs = {
            'password': {'write_only': True}
        }

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if instance.avatar:
            data['avatar'] = instance.avatar.url
        return data

    def create(self, validated_data):
        user = User(**validated_data)
        user.set_password(validated_data['password'])
        user.save()
        if user.role == 'expert':
            ExpertProfile.objects.create(user=user)
        return user
    
class UserChangePasswordSerializer(serializers.Serializer):
    old_pass = serializers.CharField(max_length=255, style={'input_type': 'password'}, write_only=True)
    new_pass = serializers.CharField(max_length=255, style={'input_type': 'password'}, write_only=True)

    def validate(self, data):
        user = self.context.get('user')
        if not user.check_password(data['old_pass']):
            raise serializers.ValidationError("Mật khẩu cũ không đúng.")
        return data

    def save(self):
        user = self.context.get('user')
        user.set_password(self.validated_data['new_pass'])
        user.save()

class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()


class ResetPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6, min_length=6)
    new_password = serializers.CharField(min_length=6, write_only=True)
#================================================EXPERT=============================================================
       
class ExpertProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExpertProfile
        fields = ['id', 'user', 'specialty', 'bio', 'years_experience', 'rating', 'is_available']
        extra_kwargs = {
            'rating': {'read_only': True},
            'user': {'read_only': True},
        }

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['user'] = {
            'id': instance.user.id,
            'full_name': instance.user.full_name or instance.user.username,
            'avatar': instance.user.avatar.url if instance.user.avatar else None,
        }
        return data
         
class ExpertProfileDetailSerializer(ExpertProfileSerializer):
    class Meta:
        model = ExpertProfileSerializer.Meta.model
        fields = ExpertProfileSerializer.Meta.fields + ['certification', 'bio', 'years_experience']

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['user'] = {
            'id': instance.user.id,
            'full_name': instance.user.full_name,
            'avatar': instance.user.avatar.url if instance.user.avatar else None,
        }
        return data


class ExpertProfileMeSerializer(ExpertProfileDetailSerializer):
    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['user'] = UserSerializer(instance.user).data
        return data
         
class UserExpertConnectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserExpertConnection
        fields = ['id', 'user', 'expert', 'note', 'status', 'ended_at', 'created_date']
        extra_kwargs = {
            'user': {'read_only': True},
            'expert': {'read_only': True},
            'ended_at': {'read_only': True},
        }

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['user'] = {
            'id': instance.user.id,
            'full_name': instance.user.full_name or instance.user.username,
            'avatar': instance.user.avatar.url if instance.user.avatar else None,
        }
        return data

    def validate(self, data):
        new_status = data.get('status')
        if new_status is None or self.instance is None:
            return data

        current = self.instance.status
        is_expert = self.context['request'].user.role == 'expert'

        if current == 'ended':
            raise serializers.ValidationError({'status': 'Kết nối đã kết thúc, không thể thay đổi trạng thái.'})

        if current == 'pending' and new_status == 'active':
            if not is_expert:
                raise serializers.ValidationError({'status': 'Chỉ chuyên gia mới được chấp nhận kết nối.'})
        elif current == 'pending' and new_status == 'ended':
            pass
        elif current == 'active' and new_status == 'ended':
            pass
        else:
            raise serializers.ValidationError({'status': f"Không thể chuyển từ '{current}' sang '{new_status}'."})

        if new_status == 'ended':
            data['ended_at'] = timezone.now()

        return data
        
    



class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = ['id', 'connection', 'sender', 'content', 'msg_type', 'is_read', 'created_date']
        extra_kwargs = {
            'connection': {'read_only': True},
            'sender': {'read_only': True},
            'created_date': {'read_only': True},
        }
          
  
            