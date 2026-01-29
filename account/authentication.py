from rest_framework_simplejwt.authentication import JWTAuthentication

class CookieOrHeaderJWTAuthentication(JWTAuthentication):
    """
    - If Authorization header exists -> use it (DEV)
    - Else try to read access token from cookie (PROD cookie-only)
    """
    def authenticate(self, request):
        header = self.get_header(request)
        if header is not None:
            return super().authenticate(request)

        raw_token = request.COOKIES.get("access")
        if not raw_token:
            return None

        validated_token = self.get_validated_token(raw_token)
        user = self.get_user(validated_token)
        return (user, validated_token)
