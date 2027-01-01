from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator

class Pooja(models.Model):
 name=models.CharField(max_length=150)
 description=models.TextField(blank=True)
 category=models.CharField(max_length=100)
 def __str__(self): return self.name

class PanditProfile(models.Model):
 user=models.OneToOneField(settings.AUTH_USER_MODEL,on_delete=models.CASCADE,related_name='pandit_profile')
 display_name=models.CharField(max_length=150)
 phone=models.CharField(max_length=20,blank=True)
 city=models.CharField(max_length=100,default='Hyderabad')
 area=models.CharField(max_length=100)
 service_areas=models.JSONField(default=list,blank=True)
 tradition=models.CharField(max_length=100,blank=True)
 qualifications=models.TextField(blank=True)
 languages=models.JSONField(default=list)
 experience_years=models.PositiveIntegerField(default=0)
 service_modes=models.JSONField(default=list,blank=True)
 availability_notes=models.TextField(blank=True)
 bio=models.TextField(blank=True)
 verified=models.BooleanField(default=False)
 services=models.ManyToManyField(Pooja,through='PanditService',related_name='pandits')
 def __str__(self): return self.display_name

class PanditService(models.Model):
 pandit=models.ForeignKey(PanditProfile,on_delete=models.CASCADE,related_name='offerings')
 pooja=models.ForeignKey(Pooja,on_delete=models.CASCADE)
 price=models.DecimalField(max_digits=10,decimal_places=2,validators=[MinValueValidator(1)])
 class Meta: constraints=[models.UniqueConstraint(fields=['pandit','pooja'],name='unique_pandit_pooja')]

class Booking(models.Model):
 STATUS=[('requested','Requested'),('accepted','Accepted'),('rejected','Rejected'),('cancelled','Cancelled'),('completed','Completed')]
 customer=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.PROTECT,related_name='bookings')
 pandit=models.ForeignKey(PanditProfile,on_delete=models.PROTECT,related_name='bookings')
 pooja=models.ForeignKey(Pooja,on_delete=models.PROTECT)
 scheduled_at=models.DateTimeField()
 address=models.TextField()
 language=models.CharField(max_length=20,choices=[('te','Telugu'),('hi','Hindi'),('en','English')])
 price=models.DecimalField(max_digits=10,decimal_places=2)
 status=models.CharField(max_length=12,choices=STATUS,default='requested')
 created_at=models.DateTimeField(auto_now_add=True)
 def __str__(self): return f'Booking {self.pk}'
