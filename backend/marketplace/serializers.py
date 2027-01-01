from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.utils import timezone
from .models import Pooja,PanditProfile,PanditService,Booking

class RegisterSerializer(serializers.ModelSerializer):
 password=serializers.CharField(write_only=True,validators=[validate_password])
 class Meta: model=User;fields=['id','username','email','password','first_name']
 def create(self,validated_data): return User.objects.create_user(**validated_data)
class PoojaSerializer(serializers.ModelSerializer):
 class Meta: model=Pooja;fields='__all__'
class ServiceSerializer(serializers.ModelSerializer):
 pooja_name=serializers.CharField(source='pooja.name',read_only=True)
 class Meta: model=PanditService;fields=['pooja','pooja_name','price']
class PanditSerializer(serializers.ModelSerializer):
 offerings=ServiceSerializer(many=True,read_only=True)
 class Meta: model=PanditProfile;fields=['id','display_name','city','area','service_areas','tradition','qualifications','languages','experience_years','service_modes','availability_notes','bio','verified','offerings']
class PanditCreateSerializer(serializers.ModelSerializer):
 class Meta: model=PanditProfile;fields=['display_name','phone','city','area','service_areas','tradition','qualifications','languages','experience_years','service_modes','availability_notes','bio']
 def validate_languages(self,value):
  if not isinstance(value,list) or not value or any(x not in ['te','hi','en'] for x in value): raise serializers.ValidationError('Choose one or more: te, hi, en')
  return value
 def validate_service_areas(self,value):
  if not isinstance(value,list) or any(not isinstance(area,str) for area in value): raise serializers.ValidationError('Enter service areas as a list of names')
  return [area.strip() for area in value if area.strip()]
 def validate_service_modes(self,value):
  allowed=['home_visit','temple','online_consultation']
  if not isinstance(value,list) or any(mode not in allowed for mode in value): raise serializers.ValidationError('Choose from home visits, temple ceremonies, or online consultations')
  return value
class BookingSerializer(serializers.ModelSerializer):
 customer=serializers.CharField(source='customer.username',read_only=True)
 pandit_name=serializers.CharField(source='pandit.display_name',read_only=True)
 pooja_name=serializers.CharField(source='pooja.name',read_only=True)
 class Meta: model=Booking;fields=['id','customer','pandit','pandit_name','pooja','pooja_name','scheduled_at','address','language','price','status','created_at'];read_only_fields=['price','status']
 def validate_scheduled_at(self,value):
  if value<=timezone.now(): raise serializers.ValidationError('Choose a future date/time')
  return value
 def validate(self,attrs):
  pandit=attrs['pandit'];pooja=attrs['pooja'];lang=attrs['language']
  if not pandit.verified: raise serializers.ValidationError('Pandit is not yet verified')
  if lang not in pandit.languages: raise serializers.ValidationError('Pandit does not support this language')
  try: service=PanditService.objects.get(pandit=pandit,pooja=pooja)
  except PanditService.DoesNotExist: raise serializers.ValidationError('Pandit does not offer this pooja')
  attrs['_service_price']=service.price
  if Booking.objects.filter(pandit=pandit,scheduled_at=attrs['scheduled_at'],status__in=['requested','accepted']).exists(): raise serializers.ValidationError('Time slot unavailable')
  return attrs
 def create(self,validated_data):
  price=validated_data.pop('_service_price')
  return Booking.objects.create(customer=self.context['request'].user,price=price,**validated_data)
