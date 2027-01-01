from django.contrib import admin
from .models import Pooja,PanditProfile,PanditService,Booking
class PanditServiceInline(admin.TabularInline):
 model=PanditService;extra=1
@admin.register(PanditProfile)
class PanditAdmin(admin.ModelAdmin):
 list_display=['display_name','city','area','verified'];list_filter=['verified','city'];inlines=[PanditServiceInline]
admin.site.register(Pooja)
@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
 list_display=['id','customer','pandit','pooja','scheduled_at','status'];list_filter=['status'];readonly_fields=['price']
