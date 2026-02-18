from django.contrib import messages
from django.contrib.auth import get_user_model
from django.contrib.auth.forms import AuthenticationForm
from django.contrib.auth.views import LoginView
from django.contrib.auth.mixins import LoginRequiredMixin, UserPassesTestMixin
from django.db.models import Q, Count, Sum
from django.http import HttpResponseRedirect
from django.shortcuts import redirect
from django.urls import reverse_lazy
from django.views import View
from django.views.generic import (
    CreateView,
    DeleteView,
    DetailView,
    FormView,
    ListView,
    RedirectView,
    TemplateView,
    UpdateView,
)

from .forms import RecipeForm, RegisterForm
from .models import Recipe, Report, UserProfile

User = get_user_model()


class HomeRedirectView(RedirectView):
    pattern_name = "dashboard"

    def get_redirect_url(self, *args, **kwargs):
        if self.request.user.is_authenticated:
            return reverse_lazy("dashboard")
        return reverse_lazy("login")


class RegisterView(FormView):
    template_name = "recipe/register.html"
    form_class = RegisterForm
    success_url = reverse_lazy("login")

    def dispatch(self, request, *args, **kwargs):
        if request.user.is_authenticated:
            return redirect("dashboard")
        return super().dispatch(request, *args, **kwargs)

    def form_valid(self, form):
        user = form.save()
        UserProfile.objects.get_or_create(user=user)
        messages.success(self.request, "Account created successfully. Please log in.")
        return super().form_valid(form)


class UserLoginView(LoginView):
    template_name = "recipe/login.html"
    redirect_authenticated_user = True
    authentication_form = AuthenticationForm

    def get_form(self, form_class=None):
        form = super().get_form(form_class)
        for field in form.fields.values():
            field.widget.attrs["class"] = "form-control"
        return form

    def form_valid(self, form):
        messages.success(self.request, "Welcome back.")
        return super().form_valid(form)

    def form_invalid(self, form):
        messages.error(self.request, "Invalid username or password.")
        return super().form_invalid(form)


class UserLogoutView(LoginRequiredMixin, View):
    def post(self, request, *args, **kwargs):
        from django.contrib.auth import logout

        logout(request)
        messages.success(request, "You have been logged out.")
        return redirect("login")


class DashboardView(LoginRequiredMixin, TemplateView):
    template_name = "recipe/dashboard.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        user = self.request.user

        if user.is_staff or user.is_superuser:
            context["user_count"] = User.objects.count()
            context["recipe_count"] = Recipe.objects.count()
            context["report_count"] = Report.objects.count()
            context["my_recipe_count"] = Recipe.objects.filter(created_by=user).count()
        else:
            context["user_count"] = 1
            context["recipe_count"] = Recipe.objects.filter(created_by=user).count()
            context["report_count"] = Report.objects.filter(recipe__created_by=user).count()
            context["my_recipe_count"] = context["recipe_count"]

        context["active_recipe_count"] = Recipe.objects.filter(is_active=True).count()
        return context


class OverviewView(LoginRequiredMixin, TemplateView):
    template_name = "recipe/overview.html"


class RecipeListView(LoginRequiredMixin, ListView):
    model = Recipe
    template_name = "recipe/recipe-list.html"
    context_object_name = "recipes"
    paginate_by = 5

    def get_queryset(self):
        queryset = Recipe.objects.select_related("created_by").order_by("-created_at")
        query = self.request.GET.get("search", "").strip()
        user_id = self.request.GET.get("user", "").strip()
        status_filter = self.request.GET.get("status", "").strip()

        if query:
            queryset = queryset.filter(
                Q(title__icontains=query) | Q(description__icontains=query)
            )

        if user_id.isdigit():
            queryset = queryset.filter(created_by_id=int(user_id))

        if status_filter == "active":
            queryset = queryset.filter(is_active=True)
        elif status_filter == "inactive":
            queryset = queryset.filter(is_active=False)

        return queryset

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context["users"] = User.objects.order_by("username")
        context["search_query"] = self.request.GET.get("search", "").strip()
        context["selected_user"] = self.request.GET.get("user", "").strip()
        context["selected_status"] = self.request.GET.get("status", "").strip()
        return context


class RecipeDetailView(LoginRequiredMixin, DetailView):
    model = Recipe
    template_name = "recipe/recipe-detail.html"
    context_object_name = "recipe"


class RecipeCreateView(LoginRequiredMixin, CreateView):
    model = Recipe
    form_class = RecipeForm
    template_name = "recipe/recipe-form.html"
    success_url = reverse_lazy("recipe_list")

    def form_valid(self, form):
        form.instance.created_by = self.request.user
        messages.success(self.request, "Recipe created successfully.")
        return super().form_valid(form)


class RecipeOwnerOrStaffMixin(UserPassesTestMixin):
    def test_func(self):
        recipe = self.get_object()
        return recipe.created_by == self.request.user or self.request.user.is_staff

    def handle_no_permission(self):
        messages.error(self.request, "You can only edit or delete your own recipes.")
        return HttpResponseRedirect(reverse_lazy("recipe_list"))


class RecipeUpdateView(LoginRequiredMixin, RecipeOwnerOrStaffMixin, UpdateView):
    model = Recipe
    form_class = RecipeForm
    template_name = "recipe/recipe-form.html"
    success_url = reverse_lazy("recipe_list")

    def form_valid(self, form):
        messages.success(self.request, "Recipe updated successfully.")
        return super().form_valid(form)


class RecipeDeleteView(LoginRequiredMixin, RecipeOwnerOrStaffMixin, DeleteView):
    model = Recipe
    template_name = "recipe/recipe-confirm.html"
    success_url = reverse_lazy("recipe_list")

    def delete(self, request, *args, **kwargs):
        messages.success(request, "Recipe deleted successfully.")
        return super().delete(request, *args, **kwargs)


class ReportingView(LoginRequiredMixin, TemplateView):
    template_name = "recipe/reporting.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        totals = Report.objects.aggregate(
            total_views=Sum("total_views"),
            report_count=Count("id"),
        )
        top_reports = (
            Report.objects.select_related("recipe", "recipe__created_by")
            .order_by("-total_views")[:10]
        )

        context["total_views"] = totals["total_views"] or 0
        context["report_count"] = totals["report_count"] or 0
        context["top_reports"] = top_reports
        return context


class UserDetailsView(LoginRequiredMixin, TemplateView):
    template_name = "recipe/user-details.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        if self.request.user.is_staff or self.request.user.is_superuser:
            users = User.objects.annotate(recipe_total=Count("recipes")).order_by("-date_joined")
        else:
            users = User.objects.filter(pk=self.request.user.pk).annotate(
                recipe_total=Count("recipes")
            )

        context["users"] = users
        return context
