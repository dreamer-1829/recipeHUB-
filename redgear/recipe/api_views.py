from django.contrib.auth import get_user_model
from django.db.models import Count, Q, Sum
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.pagination import PageNumberPagination
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ActivityLog, Recipe, Report, UserProfile
from .serializers import (
    ActivityLogSerializer,
    AdminUserDetailSerializer,
    AdminUserListSerializer,
    ProfileSerializer,
    RecipeSerializer,
    RegisterSerializer,
    ReportSerializer,
)

User = get_user_model()


def log_activity(user, action, details="", request=None):
    ip_address = None
    if request:
        ip_address = request.META.get("HTTP_X_FORWARDED_FOR", "").split(",")[0].strip()
        if not ip_address:
            ip_address = request.META.get("REMOTE_ADDR")

    ActivityLog.objects.create(
        user=user if user and user.is_authenticated else None,
        action=action,
        details=details,
        ip_address=ip_address,
    )


class IsOwnerOrAdmin(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.created_by == request.user or request.user.is_staff


class StandardPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "page_size"
    max_page_size = 100


class RecipePagination(PageNumberPagination):
    page_size = 6
    page_size_query_param = "page_size"
    max_page_size = 50


class RecipeListCreateAPI(generics.ListCreateAPIView):
    serializer_class = RecipeSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = RecipePagination
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        queryset = Recipe.objects.select_related("created_by").all()
        search = self.request.query_params.get("search", "").strip()
        status_filter = self.request.query_params.get("status", "").strip()
        difficulty = self.request.query_params.get("difficulty", "").strip()
        user_id = self.request.query_params.get("user_id", "").strip()

        if search:
            queryset = queryset.filter(
                Q(title__icontains=search)
                | Q(description__icontains=search)
                | Q(ingredients__icontains=search)
            )

        if status_filter == "active":
            queryset = queryset.filter(is_active=True)
        elif status_filter == "inactive":
            queryset = queryset.filter(is_active=False)

        if difficulty in {"easy", "medium", "hard"}:
            queryset = queryset.filter(difficulty=difficulty)

        if user_id.isdigit():
            queryset = queryset.filter(created_by_id=int(user_id))

        return queryset.order_by("-created_at")

    def perform_create(self, serializer):
        recipe = serializer.save(created_by=self.request.user)
        log_activity(
            self.request.user,
            "recipe_created",
            f"Created recipe #{recipe.id} - {recipe.title}",
            self.request,
        )


class RecipeDetailAPI(generics.RetrieveUpdateDestroyAPIView):
    queryset = Recipe.objects.select_related("created_by")
    serializer_class = RecipeSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrAdmin]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def perform_update(self, serializer):
        recipe = serializer.save()
        log_activity(
            self.request.user,
            "recipe_updated",
            f"Updated recipe #{recipe.id} - {recipe.title}",
            self.request,
        )

    def perform_destroy(self, instance):
        recipe_id = instance.id
        recipe_title = instance.title
        instance.delete()
        log_activity(
            self.request.user,
            "recipe_deleted",
            f"Deleted recipe #{recipe_id} - {recipe_title}",
            self.request,
        )


class RecipeIncrementViewAPI(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        recipe = get_object_or_404(Recipe, pk=pk)
        recipe.view_count += 1
        recipe.save(update_fields=["view_count"])

        report, _ = Report.objects.get_or_create(recipe=recipe)
        report.total_views = recipe.view_count
        report.save(update_fields=["total_views", "last_updated"])

        log_activity(
            request.user,
            "recipe_viewed",
            f"Viewed recipe #{recipe.id} - {recipe.title}",
            request,
        )

        return Response(
            {
                "recipe_id": recipe.id,
                "view_count": recipe.view_count,
            },
            status=status.HTTP_200_OK,
        )


class MyRecipeListAPI(generics.ListAPIView):
    serializer_class = RecipeSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = RecipePagination

    def get_queryset(self):
        queryset = Recipe.objects.filter(created_by=self.request.user)
        search = self.request.query_params.get("search", "").strip()
        status_filter = self.request.query_params.get("status", "").strip()

        if search:
            queryset = queryset.filter(
                Q(title__icontains=search)
                | Q(description__icontains=search)
                | Q(ingredients__icontains=search)
            )

        if status_filter == "active":
            queryset = queryset.filter(is_active=True)
        elif status_filter == "inactive":
            queryset = queryset.filter(is_active=False)

        return queryset.order_by("-created_at")


class DashboardStatsAPI(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        if user.is_staff:
            stats = {
                "users": User.objects.count(),
                "recipes": Recipe.objects.count(),
                "active_recipes": Recipe.objects.filter(is_active=True).count(),
                "reports": Report.objects.count(),
                "total_views": Report.objects.aggregate(total=Sum("total_views"))["total"] or 0,
                "my_recipes": Recipe.objects.filter(created_by=user).count(),
            }
        else:
            my_recipes_qs = Recipe.objects.filter(created_by=user)
            stats = {
                "users": 1,
                "recipes": my_recipes_qs.count(),
                "active_recipes": my_recipes_qs.filter(is_active=True).count(),
                "reports": Report.objects.filter(recipe__created_by=user).count(),
                "total_views": Report.objects.filter(recipe__created_by=user).aggregate(
                    total=Sum("total_views")
                )["total"]
                or 0,
                "my_recipes": my_recipes_qs.count(),
            }

        recent_recipes = RecipeSerializer(
            Recipe.objects.filter(created_by=user).order_by("-created_at")[:5],
            many=True,
            context={"request": request},
        ).data

        return Response({"stats": stats, "recent_recipes": recent_recipes})


class ReportListAPI(generics.ListAPIView):
    serializer_class = ReportSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = StandardPagination

    def get_queryset(self):
        queryset = Report.objects.select_related("recipe", "recipe__created_by")
        if not self.request.user.is_staff:
            queryset = queryset.filter(recipe__created_by=self.request.user)
        return queryset.order_by("-total_views", "-last_updated")


class ProfileAPI(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = ProfileSerializer(request.user)
        return Response(serializer.data)

    def patch(self, request):
        serializer = ProfileSerializer(
            request.user,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        log_activity(request.user, "profile_updated", "Updated profile details", request)
        return Response(serializer.data)


class AdminDashboardAPI(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        data = {
            "total_users": User.objects.count(),
            "blocked_users": User.objects.filter(is_active=False).count(),
            "total_recipes": Recipe.objects.count(),
            "total_reports": Report.objects.count(),
            "total_views": Report.objects.aggregate(total=Sum("total_views"))["total"] or 0,
            "activity_count": ActivityLog.objects.count(),
        }
        return Response(data)


class AdminUserListAPI(generics.ListAPIView):
    serializer_class = AdminUserListSerializer
    permission_classes = [permissions.IsAdminUser]
    pagination_class = StandardPagination

    def get_queryset(self):
        queryset = User.objects.annotate(recipe_count=Count("recipes")).order_by("-date_joined")
        search = self.request.query_params.get("search", "").strip()
        blocked = self.request.query_params.get("blocked", "").strip()

        if search:
            queryset = queryset.filter(
                Q(username__icontains=search) | Q(email__icontains=search)
            )
        if blocked == "true":
            queryset = queryset.filter(is_active=False)
        elif blocked == "false":
            queryset = queryset.filter(is_active=True)
        return queryset


class AdminUserDetailAPI(generics.RetrieveAPIView):
    queryset = User.objects.prefetch_related("recipes")
    serializer_class = AdminUserDetailSerializer
    permission_classes = [permissions.IsAdminUser]


class AdminToggleUserBlockAPI(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk):
        target_user = get_object_or_404(User, pk=pk)
        if target_user.pk == request.user.pk:
            return Response(
                {"detail": "You cannot block yourself."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        target_user.is_active = not target_user.is_active
        target_user.save(update_fields=["is_active"])

        profile, _ = UserProfile.objects.get_or_create(user=target_user)
        profile.is_blocked = not target_user.is_active
        profile.role = "admin" if target_user.is_staff else "user"
        profile.save(update_fields=["is_blocked", "role"])

        action = "user_blocked" if not target_user.is_active else "user_unblocked"
        log_activity(
            request.user,
            action,
            f"{request.user.username} changed active status for {target_user.username}",
            request,
        )

        return Response(
            {
                "id": target_user.id,
                "username": target_user.username,
                "is_active": target_user.is_active,
                "is_blocked": profile.is_blocked,
            }
        )


class AdminRecipeListAPI(generics.ListAPIView):
    serializer_class = RecipeSerializer
    permission_classes = [permissions.IsAdminUser]
    pagination_class = RecipePagination

    def get_queryset(self):
        queryset = Recipe.objects.select_related("created_by").order_by("-created_at")
        search = self.request.query_params.get("search", "").strip()
        user_id = self.request.query_params.get("user_id", "").strip()
        difficulty = self.request.query_params.get("difficulty", "").strip()

        if search:
            queryset = queryset.filter(
                Q(title__icontains=search)
                | Q(description__icontains=search)
                | Q(created_by__username__icontains=search)
            )
        if user_id.isdigit():
            queryset = queryset.filter(created_by_id=int(user_id))
        if difficulty in {"easy", "medium", "hard"}:
            queryset = queryset.filter(difficulty=difficulty)
        return queryset


class ActivityMonitorAPI(generics.ListAPIView):
    serializer_class = ActivityLogSerializer
    permission_classes = [permissions.IsAdminUser]
    pagination_class = StandardPagination

    def get_queryset(self):
        queryset = ActivityLog.objects.select_related("user").all()
        search = self.request.query_params.get("search", "").strip()
        action = self.request.query_params.get("action", "").strip()
        user_id = self.request.query_params.get("user_id", "").strip()

        if search:
            queryset = queryset.filter(
                Q(action__icontains=search)
                | Q(details__icontains=search)
                | Q(user__username__icontains=search)
            )
        if action:
            queryset = queryset.filter(action__icontains=action)
        if user_id.isdigit():
            queryset = queryset.filter(user_id=int(user_id))
        return queryset.order_by("-created_at")


class RegisterAPI(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response(
            {
                "message": "Use POST on this endpoint to register a user.",
                "required_fields": ["username", "email", "password"],
            }
        )

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        log_activity(user, "user_registered", "Created account using register API", request)
        return Response(
            {"message": "User registered successfully."},
            status=status.HTTP_201_CREATED,
        )
