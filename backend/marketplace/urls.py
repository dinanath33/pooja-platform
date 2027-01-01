from django.urls import path
from . import views
urlpatterns=[path('register/',views.RegisterView.as_view()),path('poojas/',views.PoojaList.as_view()),path('pandits/',views.PanditList.as_view()),path('pandits/<int:pk>/',views.PanditDetail.as_view()),path('pandit/me/',views.MyPanditProfile.as_view()),path('pandit/services/',views.MyServices.as_view()),path('bookings/',views.Bookings.as_view()),path('bookings/<int:pk>/status/',views.BookingStatus.as_view())]
