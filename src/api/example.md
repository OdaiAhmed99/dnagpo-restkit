# Integrating the API Builder with React

This guide explains how to wire the bundled API builder into a React app so you can send authenticated requests to your Django backend in development and production.

## API client setup

The API builder at `api/client.js` wraps Axios with token management and error handling. Import the instance and configure global handlers before rendering your app.

```tsx
import { api, setApiHandlers } from "./api/client";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export default function App() {
  const navigate = useNavigate();

  useEffect(() => {
    setApiHandlers({
      authFail: () => navigate("/login"),
      anyError: (err) => {
        console.error("API error", err);
      },
    });
  }, [navigate]);

  return (/* your component tree */);
}
```

## Authentication

### Logging in via the auth endpoint

The backend exposes `/api/auth/login/` for obtaining tokens and setting cookies, so the frontend can just `POST` credentials through the shared `api` instance. In cookie mode the server writes httpOnly cookies automatically; in header or hybrid mode you will also need to keep the returned tokens in `localStorage`.

```ts
async function handleLogin() {
  try {
    const res = await api.post("/api/auth/login/", {
      email: "user@example.com",
      password: "password123",
    });
    // Header/hybrid mode only: keep tokens for future requests
    if (res.data?.access) localStorage.setItem("access", res.data.access);
    if (res.data?.refresh) localStorage.setItem("refresh", res.data.refresh);
    // Protected endpoints are now reachable
  } catch (err) {
    console.error("Login failed", err);
  }
}
```

## Protected requests

Once authentication succeeds, reuse the shared `api` instance for every protected endpoint.

```ts
const res = await api.get("/api/me/");
console.log(res.data);
```

## Common request patterns

| Method   |       Usage          |            Notes           |
| ---      | ---                  | ---                        |
| `GET`    | Retrieve resources   | `api.get("/api/courses/")` |
| `POST`   | Create new items     | `api.post("/api/courses/", payload)` |
| `PUT`    | Replace entire item  | `api.put("/api/courses/1/", payload)` |
| `PATCH`  | Update partial data  | `api.patch("/api/courses/1/", { price: 150 })` |
| `DELETE` | Remove a resource    | `api.delete("/api/courses/1/")` |

### Examples

```ts
async function fetchCourses() {
  try {
    const res = await api.get("/api/courses/");
    console.log(res.data);
  } catch (err) {
    console.error(err);
  }
}

async function createCourse() {
  const newCourse = { name: "Python 101", price: 100 };
  try {
    const res = await api.post("/api/courses/", newCourse);
    console.log(res.data);
  } catch (err) {
    console.error(err);
  }
}

async function replaceCourse() {
  const updatedCourse = { name: "Python Advanced", price: 200 };
  try {
    const res = await api.put("/api/courses/1/", updatedCourse);
    console.log(res.data);
  } catch (err) {
    console.error(err);
  }
}

async function updateCoursePrice() {
  try {
    const res = await api.patch("/api/courses/1/", { price: 150 });
    console.log(res.data);
  } catch (err) {
    console.error(err);
  }
}

async function deleteCourse() {
  try {
    await api.delete("/api/courses/1/");
    console.log("Course deleted");
  } catch (err) {
    console.error(err);
  }
}
```

## Error handling

`setApiHandlers()` centralizes responses for non-401 errors. When the backend returns `401 Unauthorized`, the client automatically attempts to refresh the access token and will run the `authFail` handler if the refresh fails (for example, if the refresh token has expired). Use this to redirect users, show toast alerts, or clean up local state.

With these snippets you can plug the API builder into your React components and focus on your UI while keeping token management and retry logic centralized.
