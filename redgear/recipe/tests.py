from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from .models import Recipe

User = get_user_model()


class RecipePermissionsTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user(username="owner", password="testpass123")
        self.other = User.objects.create_user(username="other", password="testpass123")
        self.recipe = Recipe.objects.create(
            title="Owner recipe",
            description="Owner description",
            created_by=self.owner,
            is_active=True,
        )

    def test_owner_can_edit_recipe(self):
        self.client.login(username="owner", password="testpass123")
        response = self.client.post(
            reverse("recipe_edit", kwargs={"pk": self.recipe.pk}),
            {"title": "Updated title", "description": "Updated", "is_active": "on"},
            follow=True,
        )
        self.assertEqual(response.status_code, 200)
        self.recipe.refresh_from_db()
        self.assertEqual(self.recipe.title, "Updated title")

    def test_non_owner_cannot_edit_recipe(self):
        self.client.login(username="other", password="testpass123")
        response = self.client.post(
            reverse("recipe_edit", kwargs={"pk": self.recipe.pk}),
            {"title": "Hacked", "description": "Hacked", "is_active": "on"},
            follow=True,
        )
        self.assertEqual(response.status_code, 200)
        self.recipe.refresh_from_db()
        self.assertEqual(self.recipe.title, "Owner recipe")


class AuthPagesTests(TestCase):
    def test_register_page_loads(self):
        response = self.client.get(reverse("register"))
        self.assertEqual(response.status_code, 200)

    def test_recipe_list_requires_login(self):
        response = self.client.get(reverse("recipe_list"))
        self.assertEqual(response.status_code, 302)
