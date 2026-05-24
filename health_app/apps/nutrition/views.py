from django.db.models import Prefetch, Q
from rest_framework import viewsets, generics, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.base.mixins import ExpertPlanMixin, SoftDeleteMixin, PartialUpdateMixin
from .models import NutritionPlan, Meal, MealFoodItem, FoodItem
from . import serializers


class FoodItemViewSet(viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    queryset           = FoodItem.objects.filter(active=True)
    serializer_class   = serializers.FoodItemSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends    = [filters.SearchFilter]
    search_fields      = ['food_name']


class NutritionPlanViewSet(ExpertPlanMixin, SoftDeleteMixin, PartialUpdateMixin,
                           viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class   = serializers.NutritionPlanListSerializer

    def get_queryset(self):
        food_qs = MealFoodItem.objects.filter(active=True).select_related('food_item')
        meal_qs = Meal.objects.filter(active=True).prefetch_related(
            Prefetch('food_items', queryset=food_qs)
        )
        return self.get_expert_queryset(NutritionPlan.objects).prefetch_related(
            Prefetch('meals', queryset=meal_qs)
        )

    def get_serializer_class(self):
        if self.action in ['retrieve', 'create', 'partial_update']:
            return serializers.NutritionPlanDetailSerializer
        return serializers.NutritionPlanListSerializer

    def create(self, request):
        s = serializers.NutritionPlanDetailSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        plan = s.save(**self.resolve_owner_kwargs(s.validated_data))
        return Response(serializers.NutritionPlanDetailSerializer(plan).data, status=status.HTTP_201_CREATED)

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


class MealViewSet(SoftDeleteMixin, PartialUpdateMixin,
                  viewsets.ViewSet, generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class   = serializers.MealDetailSerializer

    def get_queryset(self):
        user     = self.request.user
        food_qs  = MealFoodItem.objects.filter(active=True).select_related('food_item')
        base     = Meal.objects.filter(active=True).prefetch_related(
            Prefetch('food_items', queryset=food_qs)
        )
        if user.role == 'expert':
            # Expert can manage meals inside their own plans + their clients' plans
            return base.filter(
                Q(nutrition_plan__user=user) |
                Q(nutrition_plan__expert__user=user)
            )
        return base.filter(nutrition_plan__user=user)

    @action(methods=['post'], url_path='foods', detail=True)
    def add_food(self, request, pk=None):
        meal = self.get_object()
        s = serializers.MealFoodItemSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        fi = s.save(meal=meal)
        return Response(serializers.MealFoodItemSerializer(fi).data, status=status.HTTP_201_CREATED)

    @action(methods=['patch', 'delete'], url_path='foods/(?P<fi_id>[^/.]+)', detail=True)
    def manage_food(self, request, pk=None, fi_id=None):
        meal = self.get_object()
        fi = generics.get_object_or_404(MealFoodItem, pk=fi_id, meal=meal, active=True)
        if request.method == 'DELETE':
            fi.active = False
            fi.save()
            return Response(status=status.HTTP_204_NO_CONTENT)
        s = serializers.MealFoodItemSerializer(fi, data=request.data, partial=True)
        s.is_valid(raise_exception=True)
        fi = s.save()
        return Response(serializers.MealFoodItemSerializer(fi).data, status=status.HTTP_200_OK)
