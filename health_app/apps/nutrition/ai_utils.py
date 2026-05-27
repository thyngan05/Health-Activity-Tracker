"""
Gemini AI helper — gợi ý thực đơn dinh dưỡng.

Dùng package: google-genai (API mới, thay thế google-generativeai đã deprecated)
Free tier: 15 req/phút, 1.500 req/ngày — đủ cho app học tập.
Lấy API key miễn phí tại https://aistudio.google.com
"""
import json

from google import genai
from django.conf import settings

# ── Labels tiếng Việt ──────────────────────────────────────────────────────────

GOAL_LABELS = {
    'lose':     'Giảm cân',
    'gain':     'Tăng cân / tăng cơ',
    'maintain': 'Duy trì cân nặng',
}

# ── Build prompt ───────────────────────────────────────────────────────────────

def build_prompt(user, plan, day_of_week=None):
    """Tạo prompt gửi Gemini dựa trên thông tin user + nutrition plan."""
    profile    = getattr(user, 'health_profile', None)
    goal_label = GOAL_LABELS.get(plan.goal, plan.goal)
    conditions = 'Không có'
    if profile and profile.medical_conditions and profile.medical_conditions.strip():
        conditions = profile.medical_conditions.strip()

    # Thông tin cơ thể (chỉ thêm khi có)
    body_lines = []
    if profile:
        if profile.height_cm:
            body_lines.append(f'- Chiều cao: {float(profile.height_cm):.0f} cm')
        if profile.weight_kg:
            body_lines.append(f'- Cân nặng: {float(profile.weight_kg):.1f} kg')
        if profile.bmi:
            body_lines.append(f'- BMI: {profile.bmi}')
        if profile.gender:
            body_lines.append(f'- Giới tính: {profile.get_gender_display()}')
    body_section = '\n'.join(body_lines) if body_lines else '- (Chưa có thông tin cơ thể)'

    day_note = f'cho ngày {day_of_week}' if day_of_week else 'cho một ngày bất kỳ'

    prompt = f"""Bạn là chuyên gia dinh dưỡng. Hãy gợi ý thực đơn {day_note} cho người dùng sau:

=== THÔNG TIN NGƯỜI DÙNG ===
- Mục tiêu sức khoẻ : {goal_label}
- Calo mục tiêu/ngày: {plan.total_calories} kcal
- Bệnh nền          : {conditions}
{body_section}

=== YÊU CẦU ===
1. Gợi ý đúng 4 bữa với meal_type lần lượt: breakfast, lunch, dinner, snack
2. Mỗi bữa có 1-3 món ăn phổ biến ở Việt Nam, dễ nấu, nguyên liệu dễ mua
3. Tổng calo cả ngày xấp xỉ {plan.total_calories} kcal (sai số ± 10%)
4. Nếu có bệnh nền thì bắt buộc tránh thực phẩm gây hại cho bệnh đó
   (VD: tiểu đường → hạn chế đường, tinh bột nhanh; huyết áp cao → giảm muối)
5. Protein, carb, fat phải hợp lý (không bằng 0)
6. Trả về CHỈ JSON thuần — KHÔNG markdown, KHÔNG ```json, KHÔNG giải thích thêm

=== ĐỊNH DẠNG JSON ===
{{
  "meals": [
    {{
      "meal_type": "breakfast",
      "meal_name": "Tên tóm tắt bữa ăn",
      "total_calories": 450,
      "total_protein_g": 20.0,
      "total_carb_g": 60.0,
      "total_fat_g": 12.0,
      "food_items": [
        {{
          "food_name": "Tên món cụ thể",
          "quantity_g": 200,
          "calories": 300,
          "protein_g": 12.0,
          "carb_g": 40.0,
          "fat_g": 8.0
        }}
      ]
    }}
  ],
  "total_calories": {plan.total_calories},
  "ai_note": "Ghi chú ngắn về thực đơn (bệnh nền, lưu ý đặc biệt nếu có)"
}}"""
    return prompt


# ── Call Gemini ────────────────────────────────────────────────────────────────

def call_gemini(prompt):
    """Gọi Gemini API và trả về dict đã parse từ JSON."""
    client   = genai.Client(
        api_key      = settings.GEMINI_API_KEY,
        http_options = {'api_version': 'v1'},   # dùng v1 thay v1beta để tránh quota 0
    )
    response = client.models.generate_content(
        model="gemini-3.5-flash",
        contents = prompt,
    )
    text = response.text.strip()

    # Gemini đôi khi vẫn bọc trong ```json ... ``` dù đã dặn không làm vậy
    if text.startswith('```'):
        lines = text.splitlines()
        text  = '\n'.join(lines[1:-1]).strip()

    return json.loads(text)


# ── Main function ──────────────────────────────────────────────────────────────

def suggest_meal_plan(user, plan, day_of_week=None):
    """
    Tạo gợi ý thực đơn từ Gemini.

    Args:
        user        : User instance (cần có related health_profile)
        plan        : NutritionPlan instance
        day_of_week : 'Mon'|'Tue'|...|'Sun' hoặc None

    Returns:
        dict với keys: meals, total_calories, ai_note

    Raises:
        RuntimeError nếu GEMINI_API_KEY chưa được cấu hình
        json.JSONDecodeError nếu Gemini trả về response không hợp lệ
    """
    if not settings.GEMINI_API_KEY:
        raise RuntimeError('GEMINI_API_KEY chưa được cấu hình trong settings.')

    prompt = build_prompt(user, plan, day_of_week)
    return call_gemini(prompt)
