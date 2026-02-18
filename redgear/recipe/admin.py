from django.contrib import admin
from .models import ActivityLog, Recipe, Report, UserProfile


@admin.register(Recipe)
class RecipeAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "title",
        "difficulty",
        "cooking_time",
        "view_count",
        "created_by",
        "is_active",
        "created_at",
    )
    list_filter = ("difficulty", "is_active", "created_at")
    search_fields = ("title", "description", "ingredients", "created_by__username")


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ("id", "recipe", "total_views", "last_updated")
    search_fields = ("recipe__title",)


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "role", "is_blocked", "created_at")
    search_fields = ("user__username", "user__email")


@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "action", "ip_address", "created_at")
    list_filter = ("action", "created_at")
    search_fields = ("user__username", "action", "details")
