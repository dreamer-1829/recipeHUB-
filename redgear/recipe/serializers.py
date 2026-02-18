from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import ActivityLog, Recipe, Report, UserProfile

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ["username", "email", "password"]

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("This email is already in use.")
        return value

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("This username is already taken.")
        return value

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"],
        )
        UserProfile.objects.get_or_create(user=user, defaults={"role": "user"})
        return user


class ProfileSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()
    is_staff = serializers.BooleanField(read_only=True)

    class Meta:
        model = User
        fields = ["id", "username", "email", "is_staff", "is_active", "role"]
        read_only_fields = ["id", "is_staff", "is_active", "role"]

    def get_role(self, obj):
        try:
            return obj.profile.role
        except UserProfile.DoesNotExist:
            return "admin" if obj.is_staff else "user"

    def validate_email(self, value):
        user = self.instance
        if User.objects.exclude(pk=user.pk).filter(email__iexact=value).exists():
            raise serializers.ValidationError("This email is already in use.")
        return value

    def validate_username(self, value):
        user = self.instance
        if User.objects.exclude(pk=user.pk).filter(username__iexact=value).exists():
            raise serializers.ValidationError("This username is already taken.")
        return value


class RecipeSerializer(serializers.ModelSerializer):
    created_by = serializers.StringRelatedField(read_only=True)
    created_by_id = serializers.IntegerField(source="created_by.id", read_only=True)
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Recipe
        fields = [
            "id",
            "title",
            "description",
            "ingredients",
            "cooking_steps",
            "cooking_time",
            "difficulty",
            "image",
            "image_url",
            "view_count",
            "created_by",
            "created_by_id",
            "created_at",
            "is_active",
        ]
        read_only_fields = ["created_by", "created_by_id", "view_count"]

    def get_image_url(self, obj):
        if not obj.image:
            return None
        request = self.context.get("request")
        if request:
            return request.build_absolute_uri(obj.image.url)
        return obj.image.url


class ReportSerializer(serializers.ModelSerializer):
    recipe_title = serializers.CharField(source="recipe.title", read_only=True)
    recipe_owner = serializers.CharField(source="recipe.created_by.username", read_only=True)

    class Meta:
        model = Report
        fields = [
            "id",
            "recipe",
            "recipe_title",
            "recipe_owner",
            "total_views",
            "last_updated",
        ]


class AdminUserListSerializer(serializers.ModelSerializer):
    recipe_count = serializers.IntegerField(read_only=True)
    role = serializers.SerializerMethodField()
    is_blocked = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "is_staff",
            "is_active",
            "role",
            "is_blocked",
            "recipe_count",
            "date_joined",
        ]

    def get_role(self, obj):
        try:
            return obj.profile.role
        except UserProfile.DoesNotExist:
            return "admin" if obj.is_staff else "user"

    def get_is_blocked(self, obj):
        try:
            return obj.profile.is_blocked
        except UserProfile.DoesNotExist:
            return not obj.is_active


class AdminUserDetailSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()
    is_blocked = serializers.SerializerMethodField()
    recipes = RecipeSerializer(many=True, read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "is_staff",
            "is_active",
            "role",
            "is_blocked",
            "date_joined",
            "recipes",
        ]

    def get_role(self, obj):
        try:
            return obj.profile.role
        except UserProfile.DoesNotExist:
            return "admin" if obj.is_staff else "user"

    def get_is_blocked(self, obj):
        try:
            return obj.profile.is_blocked
        except UserProfile.DoesNotExist:
            return not obj.is_active


class ActivityLogSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = ActivityLog
        fields = ["id", "username", "action", "details", "ip_address", "created_at"]
