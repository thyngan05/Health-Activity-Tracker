from rest_framework import viewsets, generics, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Exercise, WorkoutPlan, PlanExercise, WorkoutSession
from .serializers import (
    ExerciseListSerializer, ExerciseDetailSerializer,
    WorkoutPlanListSerializer, WorkoutPlanDetailSerializer,
    PlanExerciseSerializer,
    WorkoutSessionListSerializer, WorkoutSessionDetailSerializer,
)


class ExerciseViewSet(viewsets.ViewSet, generics.ListAPIView):
    queryset         = Exercise.objects.filter(active=True)
    serializer_class = ExerciseListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        query = self.queryset
        q = self.request.query_params.get('q')
        if q:
            query = query.filter(name__icontains=q)
        category = self.request.query_params.get('category')
        if category:
            query = query.filter(category__icontains=category)
        return query

    def retrieve(self, request, pk=None):
        exercise = generics.get_object_or_404(Exercise, pk=pk, active=True)
        return Response(ExerciseDetailSerializer(exercise).data)


class WorkoutPlanViewSet(viewsets.ViewSet, generics.ListAPIView):
    serializer_class   = WorkoutPlanListSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return WorkoutPlan.objects.filter(user=self.request.user, active=True)

    def create(self, request):
        serializer = WorkoutPlanDetailSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def retrieve(self, request, pk=None):
        plan = generics.get_object_or_404(WorkoutPlan, pk=pk, user=request.user, active=True)
        return Response(WorkoutPlanDetailSerializer(plan).data)

    def partial_update(self, request, pk=None):
        plan = generics.get_object_or_404(WorkoutPlan, pk=pk, user=request.user, active=True)
        serializer = WorkoutPlanListSerializer(plan, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def destroy(self, request, pk=None):
        plan = generics.get_object_or_404(WorkoutPlan, pk=pk, user=request.user, active=True)
        plan.active = False
        plan.save()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(methods=['get', 'post'], detail=True, url_path='sessions')
    def sessions(self, request, pk=None):
        plan = generics.get_object_or_404(WorkoutPlan, pk=pk, user=request.user, active=True)
        if request.method == 'GET':
            sessions = WorkoutSession.objects.filter(plan=plan, active=True)
            return Response(WorkoutSessionListSerializer(sessions, many=True).data)
        serializer = WorkoutSessionDetailSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user, plan=plan)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class WorkoutSessionViewSet(viewsets.ViewSet, generics.ListAPIView):
    serializer_class   = WorkoutSessionListSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return WorkoutSession.objects.filter(user=self.request.user, active=True)

    def retrieve(self, request, pk=None):
        session = generics.get_object_or_404(WorkoutSession, pk=pk, user=request.user, active=True)
        return Response(WorkoutSessionDetailSerializer(session).data)
