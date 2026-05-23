# Health Activity Tracker — CLAUDE.md

## Tổng quan dự án

Ứng dụng quản lý sức khỏe và theo dõi hoạt động cá nhân (Đề tài 5 — Bài tập lớn 2026).

Người dùng có thể theo dõi sức khỏe cá nhân (BMI, nước uống, bước chân, nhịp tim), lập kế hoạch tập luyện và dinh dưỡng, viết nhật ký sức khỏe, và kết nối với chuyên gia (huấn luyện viên / chuyên gia dinh dưỡng) để nhận tư vấn.

---

## Tech Stack

### Backend
- **Framework**: Django 6.x + Django REST Framework (DRF)
- **Database**: MySQL (mysqlclient driver)
- **Auth**: OAuth2 via `django-oauth-toolkit`
- **API docs**: `drf-yasg` (Swagger/ReDoc)
- **CORS**: `django-cors-headers`
- **Media**: Cloudinary (`CloudinaryField`) — không dùng `ImageField` local
- **Rich text**: CKEditor (`RichTextField`)

### Frontend
- **Framework**: React Native + Expo (mobile — iOS & Android), chỉ được viết bằng ngôn ngữ JS — không được viết TypeScript, dùng react native ,safe-area
- **HTTP client**: Axios với OAuth2 Bearer token
- **Language**: JavaScript (JS/JSX) — không dùng TypeScript
- **State management**: Redux Toolkit (hoặc Zustand)
- **UI components**: `react-native-paper`
- **Charts**: Victory Native hoặc React Native Chart Kit (biểu đồ thống kê)
- **Validation**: React Hook Form + Yup
- **Navigation**: `@react-navigation/native` + `@react-navigation/bottom-tabs`

---
## Note
Ưu tiên lazy, lazy loading cho frontend
LÀM LAZY ƯU TIÊN CƠ CHẾ PHÂN TRANG LIMIED OFFSET


## Cấu trúc Django Apps

```
Health-Activity-Tracker/
├── Health_app/                  # Django project config (settings, urls, wsgi)
├── apps/
│   ├── base/                # BaseModel abstract, shared utilities
│   ├── accounts/            # User, ExpertProfile, auth, OAuth2
│   ├── health_profile/      # HealthProfile, BMI, DailyMetric
│   ├── workout/             # WorkoutPlan, Exercise, WorkoutLog
│   ├── nutrition/           # NutritionPlan, Meal, FoodItem
│   ├── journal/             # HealthJournal (nhật ký sức khỏe)
│   ├── reminders/           # Reminder (nước, tập luyện, nghỉ ngơi)
│   ├── statistics/          # Report, WeeklyStats, MonthlyStats
│   └── notifications/       # Notification (nhắc nhở push)
├── manage.py
└── requirements.txt
```

### BaseModel — Abstract base cho tất cả models

Mọi model trong project đều kế thừa `BaseModel` từ `apps/core/models.py`:

```python
# apps/core/models.py
class BaseModel(models.Model):
    active       = models.BooleanField(default=True)
    created_date = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_date = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
```

- `active`: soft delete — không xóa hẳn khỏi DB, giữ lại để thống kê
- `created_date`: tự set khi tạo, có index vì hay sort/filter theo ngày
- `updated_date`: tự cập nhật mỗi lần save

Ví dụ sử dụng:
```python
from apps.core.models import BaseModel

class HealthProfile(BaseModel):
    user = models.OneToOneField(User, ...)
```

### Pattern model abstract trung gian — nhóm quan hệ chung

Khi nhiều model cùng có quan hệ `(user + object)`, dùng abstract trung gian để tránh lặp:

```python
class Interaction(BaseModel):
    target = models.ForeignKey(TargetModel, on_delete=models.CASCADE)
    user   = models.ForeignKey(User, on_delete=models.CASCADE)

    class Meta:
        abstract = True

class Comment(Interaction):
    content = models.CharField(max_length=255)

class Like(Interaction):
    class Meta:
        unique_together = ('target', 'user')  # mỗi user chỉ like 1 lần
```

---

## Models chính & Quan hệ

### accounts
```python
# User mở rộng AbstractUser — không kế thừa BaseModel vì AbstractUser đã có timestamps
class User(AbstractUser):
    ROLE_CHOICES = [('user', 'User'), ('expert', 'Expert')]
    email       = EmailField(unique=True)
    full_name   = CharField(max_length=100)
    phone       = CharField(max_length=20, null=True, blank=True)
    avatar      = CloudinaryField(null=True, blank=True)  # dùng Cloudinary
    role        = CharField(max_length=10, choices=ROLE_CHOICES, default='user')
    is_active   = BooleanField(default=True)

# ExpertProfile — quan hệ OneToOne với User (chỉ tạo khi role='expert')
class ExpertProfile(BaseModel):
    user             = OneToOneField(User, related_name='expert_profile')
    specialty        = CharField(max_length=100, null=True)
    certification    = TextField(null=True)
    bio              = TextField(null=True)
    years_experience = IntegerField(default=0)
    rating           = DecimalField(max_digits=2, decimal_places=1, default=0.0)
    is_available     = BooleanField(default=True)

# UserExpertConnection — N:M users ↔ expert_profiles qua bảng trung gian
class UserExpertConnection(BaseModel):
    STATUS = [('pending', 'Pending'), ('active', 'Active'), ('ended', 'Ended')]
    user       = ForeignKey(User, related_name='expert_connections')
    expert     = ForeignKey(ExpertProfile, related_name='client_connections')
    status     = CharField(max_length=10, choices=STATUS, default='pending')
    ended_at   = DateTimeField(null=True)
    note       = TextField(null=True)
    # created_date kế thừa từ BaseModel → đóng vai trò connected_at
```

### health_profile
```python
class HealthProfile(BaseModel):
    GOAL     = [('lose', 'Lose'), ('gain', 'Gain'), ('maintain', 'Maintain')]
    ACTIVITY = [('sedentary','Sedentary'),('light','Light'),('moderate','Moderate'),
                ('active','Active'),('very_active','Very Active')]
    GENDER   = [('male', 'Male'), ('female', 'Female'), ('other', 'Other')]

    user             = OneToOneField(User, related_name='health_profile')
    height_cm        = DecimalField(max_digits=5, decimal_places=2, null=True)
    weight_kg        = DecimalField(max_digits=5, decimal_places=2, null=True)
    date_of_birth    = DateField(null=True)
    gender           = CharField(max_length=10, choices=GENDER, null=True)
    goal             = CharField(max_length=10, choices=GOAL, null=True)
    activity_level   = CharField(max_length=15, choices=ACTIVITY, null=True)
    target_weight_kg = DecimalField(max_digits=5, decimal_places=2, null=True)
    # BMI tính từ height + weight, không lưu trực tiếp (dùng @property)

class DailyTracking(BaseModel):
    user            = ForeignKey(User, related_name='daily_trackings')
    date            = DateField(db_index=True)
    water_ml        = IntegerField(default=0)
    steps           = IntegerField(default=0)
    heart_rate_avg  = IntegerField(null=True)
    heart_rate_max  = IntegerField(null=True)
    calories_burned = IntegerField(default=0)
    sleep_hours     = DecimalField(max_digits=4, decimal_places=2, null=True)
    weight_kg       = DecimalField(max_digits=5, decimal_places=2, null=True)

    class Meta:
        unique_together = ['user', 'date']
        indexes = [Index(fields=['user', 'date'])]
```

### workout
```python
class Exercise(BaseModel):
    DIFFICULTY = [('easy', 'Easy'), ('medium', 'Medium'), ('hard', 'Hard')]

    name         = CharField(max_length=150, db_index=True)
    category     = CharField(max_length=80, null=True)
    muscle_group = CharField(max_length=100, null=True)
    description  = RichTextField(null=True)              # CKEditor
    duration_min = IntegerField(default=30)
    cal_per_min  = DecimalField(max_digits=5, decimal_places=2, default=0)
    difficulty   = CharField(max_length=10, choices=DIFFICULTY, default='medium')
    video_url    = CharField(max_length=500, null=True)

class WorkoutPlan(BaseModel):
    STATUS = [('draft', 'Draft'), ('active', 'Active'), ('done', 'Done')]
    GOAL   = [('lose', 'Lose'), ('gain', 'Gain'), ('maintain', 'Maintain')]

    user               = ForeignKey(User, related_name='workout_plans')
    expert             = ForeignKey(ExpertProfile, null=True, related_name='expert_plans')
    plan_name          = CharField(max_length=150)
    goal               = CharField(max_length=10, choices=GOAL)
    start_date         = DateField(null=True)
    end_date           = DateField(null=True)
    frequency_per_week = IntegerField(default=3)
    status             = CharField(max_length=10, choices=STATUS, default='draft')

# PlanExercise — junction table WorkoutPlan ↔ Exercise (N:M)
class PlanExercise(BaseModel):
    DAY = [('Mon','Mon'),('Tue','Tue'),('Wed','Wed'),('Thu','Thu'),
           ('Fri','Fri'),('Sat','Sat'),('Sun','Sun')]

    plan        = ForeignKey(WorkoutPlan, related_name='plan_exercises')
    exercise    = ForeignKey(Exercise, related_name='plan_exercises')
    day_of_week = CharField(max_length=3, choices=DAY)
    sets        = IntegerField(null=True)
    reps        = IntegerField(null=True)
    duration_min = IntegerField(null=True)
    order_index = IntegerField(default=0)

class WorkoutSession(BaseModel):
    STATUS = [('done', 'Done'), ('skipped', 'Skipped')]

    user            = ForeignKey(User, related_name='workout_sessions')
    plan            = ForeignKey(WorkoutPlan, null=True, related_name='sessions')
    session_date    = DateTimeField(auto_now_add=True)
    duration_min    = IntegerField(default=0)
    calories_burned = IntegerField(default=0)
    status          = CharField(max_length=10, choices=STATUS, default='done')
    note            = TextField(null=True)
```

### nutrition
```python
class NutritionPlan(BaseModel):
    STATUS = [('draft', 'Draft'), ('active', 'Active'), ('done', 'Done')]
    GOAL   = [('lose', 'Lose'), ('gain', 'Gain'), ('maintain', 'Maintain')]

    user             = ForeignKey(User, related_name='nutrition_plans')
    expert           = ForeignKey(ExpertProfile, null=True, related_name='expert_nutrition_plans')
    plan_name        = CharField(max_length=150)
    goal             = CharField(max_length=10, choices=GOAL)
    total_calories   = IntegerField(default=2000)
    start_date       = DateField(null=True)
    end_date         = DateField(null=True)
    status           = CharField(max_length=10, choices=STATUS, default='draft')

class Meal(BaseModel):
    MEAL_TYPE = [('breakfast','Breakfast'),('lunch','Lunch'),
                 ('dinner','Dinner'),('snack','Snack')]
    DAY       = [('Mon','Mon'),('Tue','Tue'),('Wed','Wed'),('Thu','Thu'),
                 ('Fri','Fri'),('Sat','Sat'),('Sun','Sun')]

    nutrition_plan  = ForeignKey(NutritionPlan, related_name='meals')
    meal_type       = CharField(max_length=10, choices=MEAL_TYPE)
    meal_name       = CharField(max_length=150)
    day_of_week     = CharField(max_length=3, choices=DAY)
    total_calories  = IntegerField(default=0)
    total_protein_g = DecimalField(max_digits=6, decimal_places=2, default=0)
    total_carb_g    = DecimalField(max_digits=6, decimal_places=2, default=0)
    total_fat_g     = DecimalField(max_digits=6, decimal_places=2, default=0)

# MealFoodItem — thực phẩm inline trong meal, không tách bảng FoodItem riêng
class MealFoodItem(BaseModel):
    meal       = ForeignKey(Meal, related_name='food_items')
    food_name  = CharField(max_length=150)
    quantity_g = DecimalField(max_digits=7, decimal_places=2, default=100)
    calories   = IntegerField(default=0)
    protein_g  = DecimalField(max_digits=6, decimal_places=2, default=0)
    carb_g     = DecimalField(max_digits=6, decimal_places=2, default=0)
    fat_g      = DecimalField(max_digits=6, decimal_places=2, default=0)
```

### reminders
```python
class Reminder(BaseModel):
    TYPE = [('water','Water'),('workout','Workout'),('rest','Rest'),('custom','Custom')]

    user         = ForeignKey(User, related_name='reminders')
    type         = CharField(max_length=10, choices=TYPE)
    title        = CharField(max_length=150)
    remind_time  = TimeField()
    repeat_days  = CharField(max_length=50, null=True)  # vd: "Mon,Wed,Fri"
    # active kế thừa từ BaseModel
```

### journal
```python
class HealthJournal(BaseModel):
    MOOD = [('great','Great'),('good','Good'),('neutral','Neutral'),('bad','Bad')]

    user         = ForeignKey(User, related_name='journals')
    session      = ForeignKey('workout.WorkoutSession', null=True, related_name='journals')
    entry_date   = DateField(db_index=True)
    content      = TextField()
    mood         = CharField(max_length=10, choices=MOOD, default='neutral')
    energy_level = PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)]
    )
```

### chat (trong accounts hoặc app riêng)
```python
class ChatMessage(BaseModel):
    MSG_TYPE = [('text','Text'),('image','Image'),('file','File')]

    connection = ForeignKey(UserExpertConnection, related_name='messages')
    sender     = ForeignKey(User, related_name='sent_messages')
    content    = TextField()
    msg_type   = CharField(max_length=10, choices=MSG_TYPE, default='text')
    is_read    = BooleanField(default=False)
    # created_date kế thừa từ BaseModel → đóng vai trò sent_at
```

### statistics
```python
class HealthReport(BaseModel):
    PERIOD = [('week','Week'),('month','Month'),('year','Year')]

    user              = ForeignKey(User, related_name='health_reports')
    period_type       = CharField(max_length=10, choices=PERIOD)
    period_start      = DateField()
    period_end        = DateField()
    avg_bmi           = DecimalField(max_digits=4, decimal_places=2, null=True)
    total_workout_min = IntegerField(default=0)
    total_cal_burned  = IntegerField(default=0)
    avg_water_ml      = IntegerField(default=0)
    avg_steps         = IntegerField(default=0)
    # created_date kế thừa từ BaseModel → đóng vai trò generated_at
```

### Quan hệ tóm tắt

| Bảng A | Bảng B | Kiểu |
|--------|--------|------|
| `users` | `expert_profiles` | 1 : 1 |
| `users` | `health_profiles` | 1 : 0..1 |
| `users` ↔ `expert_profiles` | `user_expert_connections` | N : M |
| `user_expert_connections` | `chat_messages` | 1 : N |
| `users` | `daily_trackings` | 1 : N |
| `users` | `workout_plans` | 1 : N |
| `workout_plans` ↔ `exercises` | `plan_exercises` | N : M |
| `users` | `workout_sessions` | 1 : N |
| `users` | `nutrition_plans` | 1 : N |
| `nutrition_plans` | `meals` | 1 : N |
| `meals` | `meal_food_items` | 1 : N |
| `users` | `reminders` | 1 : N |
| `users` | `health_journals` | 1 : N |
| `users` | `health_reports` | 1 : N |

---

## Quy tắc viết code (Tech Lead Guidelines)

### 1. API — Dùng Class-based Views

- Dùng `viewsets.ViewSet` kết hợp generic views (`generics.ListAPIView`, v.v.), hoặc `APIView` / `ModelViewSet`.
- Không dùng function-based views.
- Chỉ viết đúng và đủ API — không dư, không thiếu.

```python
class SomeViewSet(viewsets.ViewSet, generics.ListAPIView):
    queryset         = SomeModel.objects.filter(active=True)
    serializer_class = SomeSerializer
    pagination_class = ItemPaginator

    def get_queryset(self):
        query = self.queryset
        q = self.request.query_params.get('q')
        if q:
            query = query.filter(name__icontains=q)
        return query

    def get_permissions(self):
        if self.action in ['some_action'] and self.request.method == 'POST':
            return [IsAuthenticated()]
        return [AllowAny()]
```

- Action thêm dùng `@action(methods=[...], url_path='...', detail=True/False)`
- Upload file dùng `parser_classes = [parsers.MultiPartParser]`
- Toggle trạng thái (vd: like) dùng `get_or_create` rồi đảo `active` — không tạo thêm record

### 2. Serializer

Mỗi model cần **2 serializer**:
- `XxxListSerializer` — dùng cho list (ít field hơn)
- `XxxDetailSerializer` — dùng cho chi tiết (đầy đủ field, nested)

Ngoài ra có thể dùng:
- `SimpleSerializer` (ít field, dùng cho PATCH)
- `FullSerializer` (nhiều field, dùng cho GET)
```python
class ItemSerializer(serializers.ModelSerializer):
    def to_representation(self, instance):
        data = super().to_representation(instance)
        if instance.image:
            data['image'] = instance.image.url  # chuyển CloudinaryField thành URL
        return data

class ChildSerializer(ItemSerializer):
    class Meta:
        model  = ItemSerializer.Meta.model
        fields = ItemSerializer.Meta.fields + ['them_field']
```

- Field chỉ ghi (không trả ra): `extra_kwargs: {'field': {'write_only': True}}`
- Override `create` để hash password: dùng `set_password()`, không lưu plain text


- Có một `ItemSerializer` cơ sở override `to_representation` để chuyển Cloudinary field thành `.url`
- Serializer con kế thừa và mở rộng `fields` bằng cộng list: `fields = ParentSerializer.Meta.fields + ['field_mới']`
- Field chỉ dùng để ghi (không trả ra) khai báo `extra_kwargs: {'field': {'write_only': True}}`
- Override `to_representation` để thêm dữ liệu tính toán vào response
- Khi không muốn ảnh hưởng tới quá trình deserialize thì ghi đè to_representation
- Override `create` để xử lý password: dùng `set_password()`, không lưu plain text
- Ghi đè càng nhiều càng tốt, nhưng phải hợp lý

```python
class ItemSerializer(serializers.ModelSerializer):
    def to_representation(self, instance):
        data = super().to_representation(instance)
        if instance.image:
            data['image'] = instance.image.url
        return data

class ChildSerializer(ParentSerializer):
    class Meta:
        model = ParentSerializer.Meta.model
        fields = ParentSerializer.Meta.fields + ['thêm_field']
```

#### Lưu ý chi tiết

**1. Xử lý ảnh Cloudinary — bắt buộc dùng `to_representation`**
`CloudinaryField` không tự trả `.url` trong JSON. Mọi serializer có field ảnh phải override thủ công, hoặc kế thừa `ItemSerializer`.

```python
def to_representation(self, instance):
    data = super().to_representation(instance)
    if instance.image:
        data['image'] = instance.image.url  # bắt buộc
    return data
```

**2. Kế thừa `ItemSerializer` cho model có ảnh**

```python
class CourseSerializer(ItemSerializer):  # ✅ đúng
class CourseSerializer(serializers.ModelSerializer):  # ❌ thiếu xử lý ảnh
```

**3. Nested serializer — đọc/ghi khác nhau**
Dùng `write_only` để nhận ID khi tạo, dùng `to_representation` để trả object đầy đủ khi đọc:

```python
extra_kwargs = {'lesson': {'write_only': True}}

def to_representation(self, instance):
    data = super().to_representation(instance)
    data['user'] = UserSerializer(instance.user).data
    return data
```

**4. Dữ liệu phụ thuộc `request` — lấy từ `self.context`**

```python
request = self.context.get('request')
if request and request.user and request.user.is_authenticated:
    data['liked'] = instance.like_set.filter(user=request.user, active=True).exists()
```

Khi gọi serializer thủ công ngoài view, nhớ truyền context:
```python
Serializer(instance, context={'request': request})
```

**5. Field `active` từ `BaseModel` — thường nên exclude**
Không expose `active` ra client để tránh bị can thiệp trực tiếp vào soft delete.
## Lưu ý khi phát triển

1. Luôn dùng **biến môi trường** (`.env`) cho `SECRET_KEY`, DB password, OAuth2 credentials.
2. Không commit `.env` vào git.
3. Chạy migrations sau mỗi lần thay đổi model: `python manage.py makemigrations && python manage.py migrate`.
4. Dùng `select_related` / `prefetch_related` để tránh N+1 query.
5. Test API bằng Swagger UI tại `/swagger/` trong môi trường dev.
6. PyMySQL cần patch version để Django chấp nhận: `pymysql.version_info = (x, x, x, 'final', 0)` trước `pymysql.install_as_MySQLdb()`.
7. `ALLOWED_HOSTS` trong `settings.py` chỉ khai báo **1 lần** — khai báo 2 lần thì lần sau ghi đè lần trước.

Khi POST/PUT → bỏ qua field user này, không nhận input từ client (tránh user tự chỉnh sửa thông tin người khác)

### 3. Validate dữ liệu ở cả FE và BE

**Backend** — validate trong serializer:
```python
def validate_weight_kg(self, value):
    if value < 20 or value > 500:
        raise serializers.ValidationError("Cân nặng không hợp lệ.")
    return value
```

**Frontend** — validate bằng Yup trước khi gọi API:
```js
const schema = yup.object({ weight_kg: yup.number().min(20).max(500).required() })
```

### 4. Đếm dùng `count()`
```python
# ĐÚNG
total = WorkoutLog.objects.filter(user=user).count()

# SAI — không dùng len()
total = len(WorkoutLog.objects.filter(user=user))
```

### 5. Ưu tiên truy vấn chỉ mục (Index)
- Các field hay lọc theo (`date`, `user`, `name`) phải có `db_index=True` hoặc `Meta.indexes`.
- Truy vấn phải filter trên indexed fields trước, tránh full-table scan.
- Dùng `select_related` cho ForeignKey, `prefetch_related` cho ManyToMany để tránh N+1 query.

```python
DailyMetric.objects.filter(user=request.user, date__range=[start, end])

class Meta:
    indexes = [models.Index(fields=['user', 'date'])]
```

### 6. Quan hệ ngược / ManyToMany — tránh N+1 query

Khi một serializer cần trả về danh sách quan hệ ngược (FK ngược hoặc M2M), **bắt buộc** kết hợp:

1. `prefetch_related` trong queryset của view
2. Nested serializer tường minh trong serializer class (`field = XSerializer(many=True, read_only=True)`)

```python
# views.py
def get_queryset(self):
    return WorkoutPlan.objects.filter(user=self.request.user, active=True)\
        .prefetch_related('plan_exercises__exercise')

# serializers.py
class WorkoutPlanDetailSerializer(WorkoutPlanListSerializer):
    plan_exercises = PlanExerciseSerializer(many=True, read_only=True)  # nested tường minh
```

Không dùng `prefetch_related` thì mỗi item trong list sẽ sinh thêm N query (N+1).
Không dùng nested serializer thì DRF chỉ trả danh sách pk thay vì object đầy đủ.

### 7. Models có 2 FK trỏ về cùng 1 model

Phải dùng `related_name` khác nhau:

```python
class WorkoutPlan(Model):
    user   = ForeignKey(User, related_name='workout_plans')
    expert = ForeignKey(User, null=True, related_name='expert_plans')
```

---

## URLs — DefaultRouter

Dùng `DefaultRouter` đăng ký tất cả ViewSet, không khai báo URL thủ công cho CRUD tiêu chuẩn:

```python
router = DefaultRouter()
router.register('resource', views.SomeViewSet, basename='resource')
urlpatterns = [path('', include(router.urls))]
```

---

## Permissions

```python
class IsExpert(BasePermission):
    def has_permission(self, request, view):
        return request.user.role == 'expert'

class IsOwner(IsAuthenticated):
    def has_object_permission(self, request, view, obj):
        return super().has_permission(request, view) and request.user == obj.user
```

---

## Paginators

```python
class ItemPaginator(pagination.PageNumberPagination):
    page_size = 10
```

---

## Admin

- Tạo `MyAdminSite(admin.AdminSite)` thay vì dùng `admin.site` mặc định.
- Thêm URL tùy chỉnh (thống kê, v.v.) bằng override `get_urls()` — đặt URL mới **trước** `super().get_urls()`.
- Preview ảnh trong admin dùng `mark_safe` + `readonly_fields`.
- CKEditor trong admin form dùng `CKEditorUploadingWidget`.
- Trang thống kê dùng `TemplateResponse` + annotate queryset, render biểu đồ bằng **Chart.js CDN**.

```python
class MyAdminSite(admin.AdminSite):
    def get_urls(self):
        return [
            path('stats/', self.my_stats_view),  # thêm trước super()
        ] + super().get_urls()

    def my_stats_view(self, request):
        data = SomeModel.objects.annotate(count=Count('related')).values('name', 'count')
        return TemplateResponse(request, 'admin/stats.html', {'stats': data})
```

```html
<!-- stats.html — nhúng Chart.js từ CDN -->
{% extends 'admin/base_site.html' %}
{% block content %}
<canvas id="myChart"></canvas>
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<script>
  const labels = [{% for s in stats %}'{{ s.name }}',{% endfor %}];
  const data   = [{% for s in stats %}{{ s.count }},{% endfor %}];
  new Chart(document.getElementById('myChart'), {
    type: 'bar',
    data: { labels, datasets: [{ data }] }
  });
</script>
{% endblock %}
```

---

## Authentication — OAuth2

Dùng `django-oauth-toolkit` (DOT) với grant type **Password** hoặc **Authorization Code**.

### Cấu hình
```python
INSTALLED_APPS += ['oauth2_provider', 'rest_framework']

OAUTH2_PROVIDER = {
    'ACCESS_TOKEN_EXPIRE_SECONDS': 3600,
    'REFRESH_TOKEN_EXPIRE_SECONDS': 86400 * 7,
    'SCOPES': {
        'read': 'Đọc dữ liệu',
        'write': 'Ghi dữ liệu',
        'expert': 'Quyền chuyên gia',
    },
}

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'oauth2_provider.contrib.rest_framework.OAuth2Authentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
}
```

### Flow đăng nhập
1. Client gửi `POST /o/token/` với `grant_type=password`, `username`, `password`, `client_id`
2. Server trả về `access_token` + `refresh_token`
3. Client gửi mọi request với header: `Authorization: Bearer <access_token>`
4. Refresh: `POST /o/token/` với `grant_type=refresh_token`

---

## Database — MySQL

```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'health_tracker_db',
        'USER': 'root',
        'PASSWORD': 123456,           # đặt qua biến môi trường
        'HOST': 'localhost',
        'PORT': '3306',
        'OPTIONS': {
            'charset': 'utf8mb4',
            'init_command': "SET sql_mode='STRICT_TRANS_TABLES'",
        },
    }
}
```

Tạo DB trước khi migrate:
```sql
CREATE DATABASE health_tracker_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

## API Endpoints (tổng quan)

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/o/token/` | Lấy access token (OAuth2) |
| POST | `/o/token/` (refresh) | Refresh token |
| POST | `/accounts/users/` | Đăng ký tài khoản |
| GET/PATCH | `/accounts/users/current-user/` | Xem/cập nhật hồ sơ cá nhân |
| GET/PUT | `/health-profile/` | Hồ sơ sức khỏe (chiều cao, cân nặng, mục tiêu) |
| GET/POST | `/health-profile/daily-trackings/` | Chỉ số hàng ngày (bước, nước, nhịp tim) |
| GET/POST/PUT | `/workout/plans/` | Kế hoạch tập luyện |
| GET/POST | `/workout/sessions/` | Buổi tập |
| GET | `/exercises/` | Danh sách bài tập |
| GET/POST | `/nutrition/plans/` | Kế hoạch dinh dưỡng |
| GET/POST | `/journal/` | Nhật ký sức khỏe |
| GET/POST | `/reminders/` | Nhắc nhở |
| GET | `/statistics/` | Báo cáo sức khỏe |
| GET | `/accounts/experts/` | Danh sách chuyên gia |
| POST | `/accounts/experts/{id}/connect/` | Kết nối với chuyên gia |
| GET | `/swagger/` | Swagger UI (dev only) |
| GET | `/redoc/` | ReDoc (dev only) |

---

## Frontend — React Native (Expo)

### Màu sắc & Theme

```js
// configs/Colors.js
export const Colors = {
  primary:    '#2E7D32',   // xanh lá đậm — header, button chính, active tab
  primaryLight: '#4CAF50', // xanh lá nhạt — progress bar, badge
  background: '#FFFFFF',
  surface:    '#F5F5F5',   // card background
  textPrimary: '#1A1A1A',
  textSecondary: '#757575',
  accent:     '#1565C0',   // xanh dương — secondary action
  danger:     '#C62828',
};
```

### Cấu trúc màn hình (từ mockup)

```
mobile/screens/
├── Auth/
│   ├── LoginScreen.jsx          ← "Welcome Back" — email/pass + Google/Apple
│   ├── RegisterScreen.jsx
│   └── RoleSelectScreen.jsx     ← "Choose Your Role": user | expert
├── Onboarding/
│   └── SetupProfileScreen.jsx   ← Basics → Primary Goal → Activity Level → Calculate
├── Home/
│   └── HomeScreen.jsx           ← "Hello, Alex!" — daily steps, heart rate, sleep, calories, Up Next
├── Workout/
│   ├── WorkoutPlansScreen.jsx   ← danh sách plan, "Create New Plan"
│   └── WorkoutDetailScreen.jsx  ← chi tiết plan, Continue Plan
├── Nutrition/
│   └── NutritionScreen.jsx      ← Calories, Macros donut chart, Today's Meals
├── Journal/
│   └── JournalScreen.jsx        ← Mood icons, Energy Level, Notes, Recent Entries
├── Health/
│   └── VitalityStatsScreen.jsx  ← Weight Trend chart, Week/Month/Year tabs
├── Reminder/
│   └── ReminderScreen.jsx       ← Active Reminders list + Create Reminder form
├── Expert/
│   ├── FindExpertScreen.jsx     ← Search + Expert cards + Connect button
│   └── ExpertProfileScreen.jsx  ← Chi tiết chuyên gia
├── Profile/
│   └── ProfileScreen.jsx        ← Avatar, stats, Edit Profile, Settings, Logout
└── ExpertDashboard/
    └── ExpertDashboardScreen.jsx ← Dashboard chuyên gia: stats, Active Roster, Plans
```

### Navigation Architecture

Có 2 stack riêng biệt tuỳ theo `role` sau khi login:

```
NavigationContainer
├── AuthStack (chưa đăng nhập)
│   ├── LoginScreen
│   ├── RegisterScreen
│   ├── RoleSelectScreen
│   └── SetupProfileScreen  ← onboarding lần đầu
├── UserTabs (role = 'user')
│   ├── Tab: Home          icon="home-outline"
│   ├── Tab: Workout       icon="dumbbell"
│   ├── Tab: Nutrition     icon="food-apple-outline"
│   ├── Tab: Journal       icon="book-heart-outline"
│   └── Tab: Profile       icon="account-outline"
│       └── Stack trong Profile: ReminderScreen, FindExpertScreen, ExpertProfileScreen
└── ExpertTabs (role = 'expert')
    ├── Tab: Dashboard     icon="view-dashboard-outline"
    ├── Tab: Clients       icon="account-group-outline"
    ├── Tab: Plans         icon="clipboard-list-outline"
    └── Tab: Profile       icon="account-outline"
```

### Component

- Dùng function component, `export default` ở cuối hoặc khai báo.
- Style định nghĩa bằng `StyleSheet.create({})` đặt cuối file, không inline.
- Layout dùng Flexbox (`flex`, `alignItems`, `justifyContent`).

```javascript
export default function SomeScreen() {
  return (
    <View style={styles.container}>
      <Text>...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
});
```

### Navigation — Bottom Tabs

Dùng `@react-navigation/native` + `@react-navigation/bottom-tabs`. `NavigationContainer` phải bọc ngoài cùng. Icon tab dùng `Icon` của `react-native-paper` (tên từ Material Community Icons).

```js
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Icon } from "react-native-paper";

const Tab = createBottomTabNavigator();

const TabNavigator = () => (
  <Tab.Navigator>
    <Tab.Screen
      name="home"
      component={Home}
      options={{ title: 'Trang chính', tabBarIcon: () => <Icon source="home" size={20} /> }}
    />
  </Tab.Navigator>
);

const App = () => (
  <NavigationContainer>
    <TabNavigator />
  </NavigationContainer>
);
```

### HTTP — Axios Instance (`configs/Apis.js`)

Tạo axios instance một lần với `baseURL`. Khi test trên điện thoại thật / Expo Go: dùng IP LAN, không dùng `localhost`.

```js
import axios from "axios";

export const endpoints = {
  'users': '/accounts/users/',
  'experts': '/accounts/experts/',
  'workout-plans': '/workout/plans/',
  // ...
};

export default axios.create({
  baseURL: 'http://192.168.x.x:8000/'
});
```

Gọi API có Bearer token (sau login):

```js
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from "axios";

export const authAxios = async () => {
  const token = await AsyncStorage.getItem('access_token');
  return axios.create({
    baseURL: 'http://192.168.x.x:8000/',
    headers: { Authorization: `Bearer ${token}` }
  });
};
```

### Pattern: Danh sách + Tìm kiếm + Infinite Scroll (Lazy Loading)

Ưu tiên lazy loading và phân trang `limit/offset`. State chuẩn: `[items, loading, q, page]`.

```js
const [items, setItems] = useState([]);
const [loading, setLoading] = useState(false);
const [q, setQ] = useState("");
const [page, setPage] = useState(1);

const loadItems = async () => {
  try {
    setLoading(true);
    let url = `${endpoints['key']}?page=${page}`;
    if (q) url += `&q=${q}`;
    const res = await Apis.get(url);
    if (page === 1) setItems(res.data.results);
    else setItems(prev => [...prev, ...res.data.results]);
    if (res.data.next === null) setPage(0);  // hết data
  } catch (ex) {
    console.error(ex);
  } finally {
    setLoading(false);
  }
};

// Debounce 500ms tránh gọi API liên tục khi gõ
useEffect(() => {
  let timer = setTimeout(() => { if (page > 0) loadItems(); }, 500);
  return () => clearTimeout(timer);
}, [q, page]);

const loadMore = () => { if (page > 0 && !loading) setPage(prev => prev + 1); };

<FlatList
  data={items}
  onEndReached={loadMore}
  onEndReachedThreshold={0.5}
  ListFooterComponent={loading && <ActivityIndicator />}
  renderItem={({ item }) => <List.Item title={item.name} />}
  keyExtractor={item => item.id.toString()}
/>
```

Reset về trang 1 khi search mới: `setPage(1)` cùng lúc với `setQ(text)`.

### Pattern: Filter bằng Chip

```js
const Header = ({ setFilterId }) => {
  const [categories, setCategories] = useState([]);
  useEffect(() => {
    Apis.get(endpoints['categories']).then(res => setCategories(res.data));
  }, []);

  return (
    <View style={[Styles.row, Styles.wrap]}>
      <TouchableOpacity onPress={() => setFilterId(null)} style={Styles.padding}>
        <Chip icon="label">Tất cả</Chip>
      </TouchableOpacity>
      {categories.map(c => (
        <TouchableOpacity key={c.id} onPress={() => setFilterId(c.id)} style={Styles.padding}>
          <Chip icon="label">{c.name}</Chip>
        </TouchableOpacity>
      ))}
    </View>
  );
};
```

### Style — Global và Per-screen

```js
// styles/Styles.js — global
export default StyleSheet.create({
  container: { flex: 1, marginTop: 50 },
  row:       { flexDirection: "row" },
  wrap:      { flexWrap: "wrap" },
  padding:   { padding: 5 },
  avatar:    { width: 80, height: 80, borderRadius: 50 },
});

// screens/Home/Style.js — per-screen, chỉ style riêng màn hình đó
export default StyleSheet.create({
  card: { margin: 8, elevation: 2 },
});
```

Kết hợp: `<View style={[Styles.row, ScreenStyles.card]}>`.

### Entry point (`index.js`)

```js
import { registerRootComponent } from 'expo';
import App from './App';
registerRootComponent(App);  // thay cho AppRegistry.registerComponent
```

### Cấu hình Expo đáng chú ý (`app.json`)

- `"newArchEnabled": true` — bật React Native New Architecture (Fabric + TurboModules)
- `"edgeToEdgeEnabled": true` (Android) — app full màn hình, cần xử lý safe area
- `"orientation": "portrait"` — khóa màn hình dọc
- Entry point dùng `registerRootComponent` từ expo thay vì `AppRegistry` trực tiếp

### Thư viện → Dùng để làm gì

| Thư viện | Component / API | Mục đích |
|---|---|---|
| `react-native` | `FlatList` | Danh sách + infinite scroll |
| `react-native` | `ActivityIndicator` | Spinner loading cuối list |
| `react-native` | `TouchableOpacity` | Bọc Chip bắt sự kiện bấm |
| `react-native-paper` | `Chip` | Tag filter có thể bấm |
| `react-native-paper` | `Searchbar` | Ô tìm kiếm đẹp sẵn |
| `react-native-paper` | `List.Item` | Mỗi dòng item: title + description + avatar |
| `react-native-paper` | `Icon` | Icon tab bar |
| `@react-navigation/native` | `NavigationContainer` | Container quản lý navigation state |
| `@react-navigation/bottom-tabs` | `createBottomTabNavigator` | Thanh tab bên dưới |
| `axios` | `axios.create()` | HTTP client với baseURL cố định |
| `expo` | `registerRootComponent` | Đăng ký component gốc |

---

## Phân quyền (Roles)

| Role | Quyền |
|------|-------|
| `user` | Quản lý hồ sơ, chỉ số, kế hoạch cá nhân, nhật ký, nhắc nhở |
| `expert` | Xem danh sách client đã kết nối, tạo kế hoạch cho client, theo dõi tiến độ client |

---

## Quy ước đặt tên

- **Apps**: `snake_case` (ví dụ: `health_profile`, `workout`)
- **Models**: `PascalCase`
- **Serializers**: `ModelNameListSerializer`, `ModelNameDetailSerializer`
- **Views**: `ModelNameListView`, `ModelNameDetailView`, hoặc `ModelNameViewSet`
- **URL names**: `app_name:model-action` (ví dụ: `workout:plan-list`)
- **React Native components**: `PascalCase`
- **React Native screens**: `XxxScreen.jsx`
- **API service files**: `xxxApi.js`

---

## Tính năng có dấu `*` (optional / nâng cao)

- `*` **Gợi ý thực đơn**: logic gợi ý dựa trên goal của user — implement sau khi core xong.
- `*` **Chat trực tiếp**: WebSocket (Django Channels) — implement sau cùng.

---

## Quy tắc chung

- Soft delete: không xóa record, chỉ set `active=False`.
- Mọi queryset trả về client đều lọc `active=True` trước.
- Ảnh luôn dùng Cloudinary (`CloudinaryField`), không lưu file local.
- Response trả về tường minh với `status=status.HTTP_200_OK` (hoặc 201, v.v.).
- Password luôn hash qua `set_password()`, không lưu plain text.


