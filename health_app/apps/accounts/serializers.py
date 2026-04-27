from rest_framework import serializers
from .models import User, ExpertProfile, UserExpertConnection, ChatMessage
#================================================USER=============================================================
class SimpleUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'avatar']


class UserSerializer(SimpleUserSerializer):
    class Meta:
        model = SimpleUserSerializer.Meta.model
        fields = SimpleUserSerializer.Meta.fields + ['id', 'username', 'password', 'email','avatar']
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
#================================================EXPERT=============================================================
       
class ExpertProfileSerializer(serializers.ModelSerializer):
     class Meta:
         model = ExpertProfile
         fields = ['id', 'user', 'specialty', 'rating', 'is_available']
         
class ExpertProfileDetailSerializer(ExpertProfileSerializer):
    class Meta:
        model = ExpertProfileSerializer.Meta.model
        fields = ExpertProfileSerializer.Meta.fields + ['certification', 'bio', 'years_experience']
         
class UserExpertConnectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserExpertConnection    
        fields = ['id','user', 'expert','status','created_date','ended_at']
        extra_kwargs = {
            'user': {'write_only': True},
            'expert': {'write_only': True}   
        }
    
class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = ['id','connection','sender','content','msg_type','is_read']
        extra_kwargs = {
                'sender': {'write_only': True},
                'connection': {'write_only': True}   
            }    
  
            