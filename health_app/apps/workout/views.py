from rest_framework import viewsets, generics, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.accounts.models import UserExpertConnection
from apps.base.mixins import ExpertPlanMixin, SoftDeleteMixin, PartialUpdateMixin
from .models import MuscleGroup, Exercise, WorkoutPlan, PlanExercise, WorkoutSession
from . import serializers

class MuscleGroupViewSet(viewsets.ViewSet, generics.ListAPIView):
    queryset           = MuscleGroup.objects.filter(active=True).order_by('name')
    serializer_class   = serializers.MuscleGroupSerializer
    permission_classes = [permissions.AllowAny]


class ExerciseViewSet(viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    permission_classes = [permissions.AllowAny]
    filter_backends    = [filters.SearchFilter, filters.OrderingFilter]
    search_fields      = ['name', 'category', 'primary_muscle__name', 'secondary_muscles__name']
    ordering_fields    = ['name', 'difficulty', 'duration_min', 'cal_per_min']

    def get_queryset(self):
        qs = Exercise.objects.filter(active=True)\
            .select_related('primary_muscle')\
            .prefetch_related('secondary_muscles')
        difficulty = self.request.query_params.get('difficulty')
        muscle     = self.request.query_params.get('muscle')
        if difficulty:
            qs = qs.filter(difficulty=difficulty)
        if muscle:
            qs = qs.filter(primary_muscle_id=muscle)
        return qs

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return serializers.ExerciseDetailSerializer
        return serializers.ExerciseListSerializer
    
class WorkoutPlanViewSet(ExpertPlanMixin, SoftDeleteMixin, PartialUpdateMixin,
                         viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class   = serializers.WorkoutPlanListSerializer

    def get_queryset(self):
        qs = self.get_expert_queryset(WorkoutPlan.objects).select_related(
            'expert__user',
        ).prefetch_related(
            'plan_exercises__exercise__secondary_muscles',
            'plan_exercises__exercise__primary_muscle',
        )
        if self.request.user.role == 'expert':
            connection_id = self.request.query_params.get('connection_id')
            if connection_id:
                try:
                    conn = UserExpertConnection.objects.get(
                        pk=connection_id, expert__user=self.request.user, status='active', active=True
                    )
                    qs = qs.filter(user=conn.user)
                except UserExpertConnection.DoesNotExist:
                    return WorkoutPlan.objects.none()
        return qs

    def get_serializer_class(self):
        if self.action in ['retrieve', 'create', 'partial_update']:
            return serializers.WorkoutPlanDetailSerializer
        return serializers.WorkoutPlanListSerializer

    def create(self, request):
        s = serializers.WorkoutPlanDetailSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        plan = s.save(**self.resolve_owner_kwargs(s.validated_data))
        return Response(serializers.WorkoutPlanDetailSerializer(plan).data, status=status.HTTP_201_CREATED)
    
    @action(methods=['get', 'post'], url_path='sessions', detail=True)
    def sessions(self, request, pk):
        plan = self.get_object()
        if request.method == 'GET':
            sess = plan.sessions.filter(active=True).order_by('-created_date')
            return Response(
                serializers.WorkoutSessionListSerializer(sess, many=True).data,
                status=status.HTTP_200_OK
            )
        s = serializers.WorkoutSessionDetailSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        sess = s.save(user=request.user, plan=plan)
        return Response(
            serializers.WorkoutSessionDetailSerializer(sess).data,
            status=status.HTTP_201_CREATED
        )

    @action(methods=['post'], url_path='exercises', detail=True)
    def create_exercise(self, request, pk):
        plan = self.get_object()
        s = serializers.PlanExerciseSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        exer = s.save(plan=plan)
        return Response(serializers.PlanExerciseSerializer(exer).data,status=status.HTTP_201_CREATED)

    @action(methods=['patch', 'delete'], url_path='exercises/(?P<pe_id>\d+)', detail=True)
    def manage_exercise(self, request, pk=None, pe_id=None):
        plan = self.get_object()
        # Giữ lại plan=plan để bảo mật, đảm bảo chỉ xóa bài tập trong plan này
        pe = generics.get_object_or_404(PlanExercise, pk=pe_id, plan=plan, active=True)

        if request.method == 'DELETE':
            pe.active = False
            pe.save()
            return Response(status=status.HTTP_204_NO_CONTENT)

        # Nếu là PATCH thì phải xử lý ở đây
        s = serializers.PlanExerciseSerializer(pe, data=request.data, partial=True)
        s.is_valid(raise_exception=True)
        s.save()
        return Response(s.data, status=status.HTTP_200_OK)

class WorkoutSessionViewSet(SoftDeleteMixin, PartialUpdateMixin,
                            viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return WorkoutSession.objects.filter(user=self.request.user, active=True)

    def get_serializer_class(self):
        if self.action in ['retrieve', 'partial_update']:
            return serializers.WorkoutSessionDetailSerializer
        return serializers.WorkoutSessionListSerializer