from django.urls import path

from . import api_views, views

urlpatterns = [
    path("", views.HomeRedirectView.as_view(), name="home"),
    path("register/", views.RegisterView.as_view(), name="register"),
    path("login/", views.UserLoginView.as_view(), name="login"),
    path("logout/", views.UserLogoutView.as_view(), name="logout"),
    path("dashboard/", views.DashboardView.as_view(), name="dashboard"),
    path("overview/", views.OverviewView.as_view(), name="overview"),
    path("recipes/", views.RecipeListView.as_view(), name="recipe_list"),
    path("recipes/add/", views.RecipeCreateView.as_view(), name="recipe_add"),
    path("recipes/<int:pk>/", views.RecipeDetailView.as_view(), name="recipe_detail"),
    path("recipes/edit/<int:pk>/", views.RecipeUpdateView.as_view(), name="recipe_edit"),
    path("recipes/delete/<int:pk>/", views.RecipeDeleteView.as_view(), name="recipe_delete"),
    path("reporting/", views.ReportingView.as_view(), name="reporting"),
    path("users/", views.UserDetailsView.as_view(), name="user_details"),
    path("api/register/", api_views.RegisterAPI.as_view(), name="api_register"),
    path("api/profile/", api_views.ProfileAPI.as_view(), name="api_profile"),
    path("api/my-recipes/", api_views.MyRecipeListAPI.as_view(), name="api_my_recipes"),
    path("api/dashboard-stats/", api_views.DashboardStatsAPI.as_view(), name="api_dashboard_stats"),
    path("api/reports/", api_views.ReportListAPI.as_view(), name="api_reports"),
    path("api/recipes/", api_views.RecipeListCreateAPI.as_view(), name="api_recipes"),
    path("api/recipes/<int:pk>/", api_views.RecipeDetailAPI.as_view(), name="api_recipe_detail"),
    path(
        "api/recipes/<int:pk>/increment-view/",
        api_views.RecipeIncrementViewAPI.as_view(),
        name="api_recipe_increment_view",
    ),
    path("api/admin/dashboard/", api_views.AdminDashboardAPI.as_view(), name="api_admin_dashboard"),
    path("api/admin/users/", api_views.AdminUserListAPI.as_view(), name="api_admin_users"),
    path("api/admin/users/<int:pk>/", api_views.AdminUserDetailAPI.as_view(), name="api_admin_user_detail"),
    path(
        "api/admin/users/<int:pk>/toggle-block/",
        api_views.AdminToggleUserBlockAPI.as_view(),
        name="api_admin_user_toggle_block",
    ),
    path("api/admin/recipes/", api_views.AdminRecipeListAPI.as_view(), name="api_admin_recipes"),
    path("api/admin/activities/", api_views.ActivityMonitorAPI.as_view(), name="api_admin_activities"),
]
