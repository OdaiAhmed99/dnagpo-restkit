from django.conf import settings
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.views import TokenRefreshView

COOKIE_NAME_ACCESS = "access"
COOKIE_NAME_REFRESH = "refresh"

def cookie_kwargs(is_refresh=False):
    # In production you want Secure=True (HTTPS)
    secure = not settings.DEBUG
    # For subdomains front/api, you may later set: domain=".exmaple.com"
    return dict(
        httponly=True,
        secure=secure,
        samesite="Lax" if settings.DEBUG else "None",  # "None" if cross-subdomain with HTTPS
        path="/api/auth/refresh/" if is_refresh else "/",
    )

class LoginView(TokenObtainPairView):
    """
    DEV: sets cookies AND returns tokens in JSON (for localStorage fallback)
    PROD: sets cookies ONLY (returns {detail: "ok"})
    """
    def post(self, request, *args, **kwargs):
        res = super().post(request, *args, **kwargs)
        access = res.data.get("access")
        refresh = res.data.get("refresh")

        # set cookies
        res.set_cookie(COOKIE_NAME_ACCESS, access, **cookie_kwargs(is_refresh=False))
        res.set_cookie(COOKIE_NAME_REFRESH, refresh, **cookie_kwargs(is_refresh=True))

        if settings.AUTH_TRANSPORT == "prod":
           
           res.data = {"detail": "ok"} 

        # dev: return tokens too (so frontend can store in localStorage if it wants)
        return res

class RefreshView(TokenRefreshView):
    def post(self, request, *args, **kwargs):
        res = super().post(request, *args, **kwargs)
        access = res.data.get("access")
        if access:
            res.set_cookie(COOKIE_NAME_ACCESS, access, **cookie_kwargs(is_refresh=False))

        if settings.AUTH_TRANSPORT == "prod":
            return Response({"detail": "ok"})
        return res