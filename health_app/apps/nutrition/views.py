from django.db.models import Prefetch, Q
from rest_framework import viewsets, generics, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.base.mixins import ExpertPlanMixin, SoftDeleteMixin, PartialUpdateMixin
from .models import NutritionPlan, Meal
from . import serializers
from .ai_utils import suggest_meal_plan


class NutritionPlanViewSet(ExpertPlanMixin, PartialUpdateMixin,
                           viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class   = serializers.NutritionPlanListSerializer

    def get_queryset(self):
        meal_qs = Meal.objects.filter(active=True)
        return self.get_expert_queryset(NutritionPlan.objects).prefetch_related(
            Prefetch('meals', queryset=meal_qs)
        )

    def get_serializer_class(self):
        if self.action in ['retrieve', 'create', 'partial_update']:
            return serializers.NutritionPlanDetailSerializer
        return serializers.NutritionPlanListSerializer

    def destroy(self, request, *args, **kwargs):
        self.get_object().delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    def create(self, request):
        s = serializers.NutritionPlanDetailSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        plan = s.save(**self.resolve_owner_kwargs(s.validated_data))
        return Response(serializers.NutritionPlanDetailSerializer(plan).data, status=status.HTTP_201_CREATED)

    @action(methods=['post'], url_path='suggest', detail=True)
    def suggest(self, request, pk=None):
        """
        POST /nutritions/plans/{id}/suggest/
        Body (tuỳ chọn): { "day_of_week": "Mon" }
        Gọi Gemini AI để gợi ý thực đơn.
        """
        plan        = self.get_object()
        day_of_week = request.data.get('day_of_week')

        try:
            data = suggest_meal_plan(request.user, plan, day_of_week)
            return Response(data, status=status.HTTP_200_OK)
        except RuntimeError as ex:
            return Response({'error': str(ex)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        except Exception as ex:
            return Response({'error': f'AI không thể tạo gợi ý: {str(ex)}'},
                            status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(methods=['get', 'post'], url_path='meals', detail=True)
    def meals(self, request, pk=None):
        plan = self.get_object()
        if request.method == 'GET':
            meals = plan.meals.filter(active=True)
            return Response(serializers.MealListSerializer(meals, many=True).data, status=status.HTTP_200_OK)
        s = serializers.MealDetailSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        meal = s.save(nutrition_plan=plan)
        return Response(serializers.MealDetailSerializer(meal).data, status=status.HTTP_201_CREATED)


class MealViewSet(PartialUpdateMixin,
                  viewsets.ViewSet, generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class   = serializers.MealDetailSerializer

    def get_queryset(self):
        user = self.request.user
        base = Meal.objects.filter(active=True)
        if user.role == 'expert':
            return base.filter(
                Q(nutrition_plan__user=user) |
                Q(nutrition_plan__expert__user=user)
            )
        return base.filter(nutrition_plan__user=user)

    def destroy(self, request, *args, **kwargs):
        self.get_object().delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
