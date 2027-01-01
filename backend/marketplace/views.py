from rest_framework import generics,permissions,status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db import transaction
from .models import Pooja,PanditProfile,PanditService,Booking
from .serializers import RegisterSerializer,PoojaSerializer,PanditSerializer,PanditCreateSerializer,BookingSerializer,ServiceSerializer

class RegisterView(generics.CreateAPIView):
 serializer_class=RegisterSerializer;permission_classes=[permissions.AllowAny]
class PoojaList(generics.ListAPIView):
 queryset=Pooja.objects.all().order_by('name');serializer_class=PoojaSerializer
class PanditList(generics.ListAPIView):
 serializer_class=PanditSerializer
 def get_queryset(self):
  qs=PanditProfile.objects.filter(verified=True).prefetch_related('offerings__pooja')
  for key in ['city','area']:
   if self.request.query_params.get(key): qs=qs.filter(**{key+'__icontains':self.request.query_params[key]})
  if self.request.query_params.get('language'): qs=qs.filter(languages__contains=[self.request.query_params['language']])
  if self.request.query_params.get('pooja'): qs=qs.filter(offerings__pooja_id=self.request.query_params['pooja'])
  return qs.distinct()
class PanditDetail(generics.RetrieveAPIView):
 queryset=PanditProfile.objects.filter(verified=True).prefetch_related('offerings__pooja');serializer_class=PanditSerializer
class MyPanditProfile(APIView):
 permission_classes=[permissions.IsAuthenticated]
 def get(self,request):
  profile=get_object_or_404(PanditProfile,user=request.user)
  return Response(PanditSerializer(profile).data)
 def post(self,request):
  if PanditProfile.objects.filter(user=request.user).exists(): return Response({'detail':'Profile already exists'},status=400)
  serializer=PanditCreateSerializer(data=request.data);serializer.is_valid(raise_exception=True)
  profile=serializer.save(user=request.user,verified=False)
  return Response(PanditSerializer(profile).data,status=201)
class MyServices(APIView):
 permission_classes=[permissions.IsAuthenticated]
 def post(self,request):
  profile=get_object_or_404(PanditProfile,user=request.user)
  serializer=ServiceSerializer(data=request.data);serializer.is_valid(raise_exception=True)
  obj,created=PanditService.objects.update_or_create(pandit=profile,pooja=serializer.validated_data['pooja'],defaults={'price':serializer.validated_data['price']})
  return Response(ServiceSerializer(obj).data,status=201 if created else 200)
class Bookings(APIView):
 permission_classes=[permissions.IsAuthenticated]
 def get(self,request):
  qs=Booking.objects.filter(customer=request.user) | Booking.objects.filter(pandit__user=request.user)
  return Response(BookingSerializer(qs.distinct().order_by('-created_at'),many=True).data)
 def post(self,request):
  serializer=BookingSerializer(data=request.data,context={'request':request});serializer.is_valid(raise_exception=True)
  booking=serializer.save();return Response(BookingSerializer(booking).data,status=201)
class BookingStatus(APIView):
 permission_classes=[permissions.IsAuthenticated]
 def post(self,request,pk):
  with transaction.atomic():
   booking=get_object_or_404(Booking.objects.select_for_update(),pk=pk)
   new=request.data.get('status')
   if booking.pandit.user_id==request.user.id and (booking.status,new) in [('requested','accepted'),('requested','rejected'),('accepted','completed')]: pass
   elif booking.customer_id==request.user.id and booking.status in ['requested','accepted'] and new=='cancelled': pass
   else: return Response({'detail':'Invalid transition or permission'},status=403)
   booking.status=new;booking.save(update_fields=['status'])
  return Response(BookingSerializer(booking).data)
