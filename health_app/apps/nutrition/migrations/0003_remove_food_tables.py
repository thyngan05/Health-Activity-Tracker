from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('nutrition', '0002_mealfooditem_manual_entry'),
    ]

    operations = [
        migrations.DeleteModel(
            name='MealFoodItem',
        ),
        migrations.DeleteModel(
            name='FoodItem',
        ),
    ]
