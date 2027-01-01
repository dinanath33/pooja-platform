from django.core.management.base import BaseCommand
from marketplace.models import Pooja
class Command(BaseCommand):
 help='Load starter pooja catalog'
 def handle(self,*args,**kwargs):
  for category,names in {'Home':['Gruhapravesam','Vastu Shanti'],'Family':['Namakaranam','Annaprasana'],'Festival':['Ganesh Pooja','Lakshmi Pooja'],'Religious':['Satyanarayana Vratham','Rudrabhishekam','Navagraha Shanti'],'Business':['Office Opening Pooja']}.items():
   for name in names: Pooja.objects.get_or_create(name=name,defaults={'category':category})
  self.stdout.write(self.style.SUCCESS('Pooja catalog ready'))
