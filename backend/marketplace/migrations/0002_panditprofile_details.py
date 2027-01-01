from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('marketplace', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='panditprofile',
            name='service_areas',
            field=models.JSONField(blank=True, default=list),
        ),
        migrations.AddField(
            model_name='panditprofile',
            name='tradition',
            field=models.CharField(blank=True, max_length=100),
        ),
        migrations.AddField(
            model_name='panditprofile',
            name='qualifications',
            field=models.TextField(blank=True),
        ),
        migrations.AddField(
            model_name='panditprofile',
            name='service_modes',
            field=models.JSONField(blank=True, default=list),
        ),
        migrations.AddField(
            model_name='panditprofile',
            name='availability_notes',
            field=models.TextField(blank=True),
        ),
    ]
