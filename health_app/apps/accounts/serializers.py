from rest_framework import serializers
from .models import User, ExpertProfile, UserExpertConnection, ChatMessage

class SimpleUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'avatar']


class UserSerializer(SimpleUserSerializer):
    class Meta:
        model = SimpleUserSerializer.Meta.model
        fields = SimpleUserSerializer.Meta.model + ['id','username','password','avatar']
        extra_kwargs = {
            'password':{
                'write_only': True
            }
        }
        
        def to_representation(self, instance):
            data = super().to_representation(instance)
            if instance.avatar:
                data['avatar'] = instance.avatar.url
            return data
        
        def create(self, validate_data):
            user = User(**validate_data)
            user.set_password(user.password)
            user.save()
            return user
        
class ExpertProfileSerializer(serializers.ModelSerializer):
     class Meta:
         model = ExpertProfile
         fields = ['id', 'user', 'specialty', 'rating', 'is_available']
         
class ExpertProfileDetailSerializer(ExpertProfileSerializer):
    class Meta:
        model = ExpertProfileSerializer.Meta.model
        fields = ExpertProfileSerializer.Meta.fields + ['certification', 'bio', 'years_experience']
         
        

            