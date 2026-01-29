# jdnagpo-rapidapi

A Django + REST API starter that keeps the `djangorestkit` signature front-and-center while letting you ship secure endpoints with minimal setup.

## Why use this template?

- **Instant Django REST foundation** – pre wired JWT login/refresh views plus reusable `account` and `your-project` apps so you can drop in new models and serializers without relearning auth every time.  
- **Frontend-ready API client** – `src/api/client.js` wraps Axios with refresh logic, global error handlers, and flexible cookie/header modes so React developer (or any JS UI) can talk to your backend out of the box.  
- **Guided docs** – `src/api/example.md` shows how to wire handlers, login, and call common methods so new contributors can go from clone to calling protected endpoints within minutes.  
- **Consistent workflow** – central settings, token helpers, and error-handling hooks let you scale to production or prototype quickly while keeping credential flows predictable.

## Highlights

| Area | What’s ready |
| --- | --- |
| Authentication | `/api/auth/login/` & `/api/auth/refresh/` views with cookie/hybrid token handling plus single source of truth in `client.js`. |
| API client | Singleton `api` instance, `setApiHandlers`, and auto-refresh logic. |
| Documentation | Markdown guide for integrating the builder with React and understanding request/response patterns. |
| Environment | `cloud/settings.py` keeps dev/prod concerns separated for safer deployments. |

## Getting started

1. Activate the virtual environment (`.venv`) and install dependencies from `requirements.txt`.  
2. Run migrations (`python manage.py migrate`) and create a Django superuser if needed.  
3. Start Django (`python manage.py runserver`) and your frontend dev server; configure `VITE_API_BASE` + `VITE_AUTH_MODE` to match your stack.  
4. Reference `src/api/example.md` for login, requests, and error handling best practices.

With `djangorestkit`, every future REST API project starts from a trusted layout, token-savvy client, and human-friendly docs.
