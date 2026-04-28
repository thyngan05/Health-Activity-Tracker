from datetime import date, timedelta, time
from django.core.management.base import BaseCommand

from apps.accounts.models import User, ExpertProfile, UserExpertConnection
from apps.health_profile.models import HealthProfile, DailyTracking
from apps.workout.models import Exercise, WorkoutPlan, PlanExercise, WorkoutSession
from apps.nutrition.models import NutritionPlan, Meal, MealFoodItem
from apps.journal.models import HealthJournal
from apps.reminders.models import Reminder


class Command(BaseCommand):
    help = 'Tạo dữ liệu mẫu tiếng Việt'

    def handle(self, *args, **kwargs):
        self.stdout.write('Đang tạo dữ liệu mẫu...')

        # ── Users ──────────────────────────────────────────────
        user1, _ = User.objects.get_or_create(
            email='nguyen.van.an@gmail.com',
            defaults=dict(username='nguyenvanan', full_name='Nguyễn Văn An',
                          phone='0901234567', role='user')
        )
        user1.set_password('123456')
        user1.save()

        user2, _ = User.objects.get_or_create(
            email='tran.thi.bich@gmail.com',
            defaults=dict(username='tranbich', full_name='Trần Thị Bích',
                          phone='0912345678', role='user')
        )
        user2.set_password('123456')
        user2.save()

        expert_user, _ = User.objects.get_or_create(
            email='le.minh.tuan@gmail.com',
            defaults=dict(username='leminhtuan', full_name='Lê Minh Tuấn',
                          phone='0923456789', role='expert')
        )
        expert_user.set_password('123456')
        expert_user.save()

        # ── ExpertProfile ──────────────────────────────────────
        expert, _ = ExpertProfile.objects.get_or_create(
            user=expert_user,
            defaults=dict(
                specialty='Huấn luyện thể hình & dinh dưỡng thể thao',
                certification='Chứng chỉ HLV cá nhân quốc tế NASM-CPT, Dinh dưỡng thể thao ISSN',
                bio='Hơn 8 năm kinh nghiệm huấn luyện cá nhân, chuyên giảm cân và tăng cơ.',
                years_experience=8,
                rating=4.8,
                is_available=True,
            )
        )

        # ── UserExpertConnection ───────────────────────────────
        UserExpertConnection.objects.get_or_create(
            user=user1, expert=expert,
            defaults=dict(status='active', note='Mục tiêu giảm 5kg trong 3 tháng')
        )

        # ── HealthProfile ──────────────────────────────────────
        HealthProfile.objects.get_or_create(
            user=user1,
            defaults=dict(
                height_cm=172, weight_kg=78, date_of_birth=date(1998, 5, 15),
                gender='male', goal='lose', activity_level='moderate', target_weight_kg=70
            )
        )
        HealthProfile.objects.get_or_create(
            user=user2,
            defaults=dict(
                height_cm=158, weight_kg=52, date_of_birth=date(2000, 9, 20),
                gender='female', goal='maintain', activity_level='light', target_weight_kg=52
            )
        )

        # ── DailyTracking (7 ngày gần nhất cho user1) ─────────
        today = date.today()
        tracking_data = [
            (0, 2200, 8500, 72, 88, 420, 7.5, 77.8),
            (1, 1800, 6200, 75, 90, 310, 6.0, 78.0),
            (2, 2500, 10200, 70, 85, 510, 8.0, 77.5),
            (3, 2000, 7800, 73, 87, 380, 7.0, 77.6),
            (4, 1500, 5000, 74, 89, 250, 5.5, 78.1),
            (5, 2800, 12000, 68, 82, 600, 8.5, 77.3),
            (6, 2100, 9000, 71, 86, 450, 7.0, 77.4),
        ]
        for days_ago, water, steps, hr_avg, hr_max, cal, sleep, weight in tracking_data:
            DailyTracking.objects.get_or_create(
                user=user1, date=today - timedelta(days=days_ago),
                defaults=dict(water_ml=water, steps=steps, heart_rate_avg=hr_avg,
                              heart_rate_max=hr_max, calories_burned=cal,
                              sleep_hours=sleep, weight_kg=weight)
            )

        # ── Exercises ──────────────────────────────────────────
        exercises_data = [
            ('Chạy bộ', 'Cardio', 'Toàn thân', 'easy', 30, 8.5),
            ('Hít đất', 'Sức mạnh', 'Ngực, Tam đầu', 'easy', 20, 5.0),
            ('Squat', 'Sức mạnh', 'Đùi, Mông', 'medium', 25, 6.0),
            ('Plank', 'Cardio', 'Cơ bụng, Lõi', 'easy', 15, 4.0),
            ('Kéo xà', 'Sức mạnh', 'Lưng, Nhị đầu', 'hard', 20, 7.0),
            ('Đạp xe', 'Cardio', 'Đùi, Bắp chân', 'easy', 45, 7.5),
            ('Burpee', 'HIIT', 'Toàn thân', 'hard', 20, 10.0),
            ('Lunges', 'Sức mạnh', 'Đùi, Mông', 'medium', 20, 5.5),
            ('Jumping Jack', 'Cardio', 'Toàn thân', 'easy', 15, 6.0),
            ('Deadlift', 'Sức mạnh', 'Lưng, Đùi sau', 'hard', 30, 8.0),
        ]
        exercises = []
        for name, cat, muscle, diff, dur, cal_min in exercises_data:
            ex, _ = Exercise.objects.get_or_create(
                name=name,
                defaults=dict(category=cat, muscle_group=muscle, difficulty=diff,
                              duration_min=dur, cal_per_min=cal_min)
            )
            exercises.append(ex)

        # ── WorkoutPlan ────────────────────────────────────────
        plan1, _ = WorkoutPlan.objects.get_or_create(
            user=user1, plan_name='Kế hoạch giảm cân tháng 4',
            defaults=dict(goal='lose', start_date=date(2026, 4, 1),
                          end_date=date(2026, 4, 30), frequency_per_week=4,
                          status='active', expert=expert)
        )
        plan2, _ = WorkoutPlan.objects.get_or_create(
            user=user2, plan_name='Kế hoạch duy trì vóc dáng',
            defaults=dict(goal='maintain', start_date=date(2026, 4, 1),
                          end_date=date(2026, 6, 30), frequency_per_week=3,
                          status='active')
        )

        # ── PlanExercise ───────────────────────────────────────
        plan_exercises = [
            (plan1, exercises[0], 'Mon', None, None, 30, 1),
            (plan1, exercises[1], 'Mon', 4, 15, None, 2),
            (plan1, exercises[2], 'Wed', 4, 12, None, 1),
            (plan1, exercises[3], 'Wed', None, None, 10, 2),
            (plan1, exercises[6], 'Fri', 3, None, 20, 1),
            (plan1, exercises[9], 'Fri', 4, 8, None, 2),
            (plan2, exercises[0], 'Tue', None, None, 30, 1),
            (plan2, exercises[7], 'Tue', 3, 12, None, 2),
            (plan2, exercises[5], 'Thu', None, None, 45, 1),
        ]
        for plan, ex, day, sets, reps, dur, order in plan_exercises:
            PlanExercise.objects.get_or_create(
                plan=plan, exercise=ex, day_of_week=day,
                defaults=dict(sets=sets, reps=reps, duration_min=dur, order_index=order)
            )

        # ── WorkoutSession ─────────────────────────────────────
        sessions_data = [
            (user1, plan1, 3, 55, 480, 'done', 'Buổi tập tốt, cảm thấy khỏe'),
            (user1, plan1, 5, 60, 520, 'done', 'Hoàn thành toàn bộ bài tập'),
            (user1, plan1, 7, 30, 200, 'skipped', 'Bận việc gia đình'),
            (user1, plan1, 10, 65, 560, 'done', 'Tăng thêm 1 set so với tuần trước'),
            (user2, plan2, 2, 45, 320, 'done', 'Buổi đầu tập lại sau nghỉ'),
            (user2, plan2, 4, 50, 350, 'done', 'Cảm giác tốt hơn'),
        ]
        sessions = []
        for user, plan, days_ago, dur, cal, status, note in sessions_data:
            s, _ = WorkoutSession.objects.get_or_create(
                user=user, plan=plan, session_date=today - timedelta(days=days_ago),
                defaults=dict(duration_min=dur, calories_burned=cal,
                              status=status, note=note)
            )
            sessions.append(s)

        # ── NutritionPlan ──────────────────────────────────────
        np1, _ = NutritionPlan.objects.get_or_create(
            user=user1, plan_name='Chế độ ăn giảm cân tháng 4',
            defaults=dict(goal='lose', total_calories=1800,
                          start_date=date(2026, 4, 1), end_date=date(2026, 4, 30),
                          status='active', expert=expert)
        )

        # ── Meals & MealFoodItems ──────────────────────────────
        meals_data = [
            ('Bữa sáng thứ Hai', 'breakfast', 'Mon', 420, 25, 55, 10, [
                ('Cháo yến mạch', 80, 300, 10, 54, 6),
                ('Trứng luộc', 60, 80, 7, 0, 5),
                ('Sữa tách béo', 200, 40, 8, 1, 0),
            ]),
            ('Bữa trưa thứ Hai', 'lunch', 'Mon', 620, 40, 70, 15, [
                ('Cơm gạo lứt', 150, 180, 4, 38, 1),
                ('Ức gà nướng', 200, 280, 52, 0, 6),
                ('Rau cải luộc', 150, 35, 3, 6, 0),
                ('Canh chua cá', 200, 125, 14, 8, 5),
            ]),
            ('Bữa tối thứ Hai', 'dinner', 'Mon', 480, 35, 45, 12, [
                ('Cá hồi hấp', 180, 280, 28, 0, 18),
                ('Khoai lang luộc', 150, 130, 3, 30, 0),
                ('Salad rau xanh', 100, 70, 4, 8, 3),
            ]),
            ('Bữa sáng thứ Tư', 'breakfast', 'Wed', 380, 20, 50, 8, [
                ('Bánh mì nguyên cám', 60, 160, 6, 30, 2),
                ('Bơ đậu phộng', 30, 95, 4, 3, 8),
                ('Chuối tiêu', 100, 89, 1, 23, 0),
                ('Sữa chua không đường', 150, 90, 9, 12, 0),
            ]),
        ]
        for name, mtype, day, cal, pro, carb, fat, foods in meals_data:
            meal, _ = Meal.objects.get_or_create(
                nutrition_plan=np1, meal_name=name, day_of_week=day,
                defaults=dict(meal_type=mtype, total_calories=cal,
                              total_protein_g=pro, total_carb_g=carb, total_fat_g=fat)
            )
            for fname, qty, fcal, fpro, fcarb, ffat in foods:
                MealFoodItem.objects.get_or_create(
                    meal=meal, food_name=fname,
                    defaults=dict(quantity_g=qty, calories=fcal,
                                  protein_g=fpro, carb_g=fcarb, fat_g=ffat)
                )

        # ── HealthJournal ──────────────────────────────────────
        journals_data = [
            (0, sessions[0], 'Hôm nay tập rất tốt! Hoàn thành hết bài tập cardio và sức mạnh. '
             'Cảm thấy cơ thể đang dần quen với cường độ mới.', 'great', 9),
            (2, sessions[1], 'Buổi tập hôm nay khá nặng. Squat và deadlift làm đùi mỏi. '
             'Cần ngủ đủ giấc để phục hồi.', 'good', 7),
            (4, None, 'Hôm nay nghỉ tập vì bận. Cố gắng ăn uống điều độ và uống đủ nước. '
             'Sẽ bù buổi tập vào ngày mai.', 'neutral', 5),
            (6, sessions[2], 'Tập nhẹ buổi tối. Cân nặng giảm 0.3kg so với tuần trước. '
             'Tinh thần rất phấn khởi, đang đi đúng hướng!', 'great', 8),
        ]
        for days_ago, session, content, mood, energy in journals_data:
            HealthJournal.objects.get_or_create(
                user=user1, entry_date=today - timedelta(days=days_ago),
                defaults=dict(session=session, content=content,
                              mood=mood, energy_level=energy)
            )

        # ── Reminders ──────────────────────────────────────────
        reminders_data = [
            (user1, 'water',   'Uống nước',          time(8, 0),  'Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
            (user1, 'water',   'Uống nước giữa giờ', time(10, 30),'Mon,Tue,Wed,Thu,Fri'),
            (user1, 'workout', 'Đến giờ tập luyện',  time(17, 30),'Mon,Wed,Fri'),
            (user1, 'rest',    'Nghỉ ngơi mắt',      time(20, 0), 'Mon,Tue,Wed,Thu,Fri'),
            (user2, 'water',   'Nhắc uống nước',      time(9, 0),  'Mon,Tue,Wed,Thu,Fri,Sat,Sun'),
            (user2, 'workout', 'Tập thể dục buổi sáng', time(6, 30), 'Tue,Thu,Sat'),
        ]
        for user, rtype, title, rtime, days in reminders_data:
            Reminder.objects.get_or_create(
                user=user, title=title,
                defaults=dict(type=rtype, remind_time=rtime, repeat_days=days)
            )

        self.stdout.write(self.style.SUCCESS(
            '\n✅ Tạo dữ liệu mẫu thành công!\n'
            '   👤 Users: nguyen.van.an@gmail.com / tran.thi.bich@gmail.com / le.minh.tuan@gmail.com\n'
            '   🔑 Mật khẩu: 123456\n'
            '   🏋️  Bài tập: 10 | Kế hoạch tập: 2 | Buổi tập: 6\n'
            '   🥗  Kế hoạch dinh dưỡng: 1 | Bữa ăn: 4\n'
            '   📓 Nhật ký: 4 | Nhắc nhở: 6 | Theo dõi ngày: 7\n'
        ))
