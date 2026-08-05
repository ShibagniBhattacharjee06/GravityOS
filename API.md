# GravityOS REST API Documentation

All endpoints return a standardized JSON response envelope:

```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "requestId": "req_1722324500_abc12",
    "timestamp": "2026-07-30T12:00:00.000Z",
    "version": "v1"
  }
}
```

---

## Authentication Endpoints (`/api/v1/auth`)

- **`POST /api/v1/auth/register`**: Register new user account.
- **`POST /api/v1/auth/login`**: Authenticate email and password.
- **`POST /api/v1/auth/google`**: Authenticate Google OAuth 2.0 ID token.
- **`POST /api/v1/auth/refresh`**: Refresh expired access token.
- **`GET /api/v1/auth/me`**: Retrieve current user profile.

---

## Project & Mission Endpoints (`/api/v1/projects`, `/api/v1/missions`)

- **`POST /api/v1/projects`**: Create new project.
- **`GET /api/v1/projects`**: List projects (`?page=1&pageSize=20&search=Mars`).
- **`POST /api/v1/missions`**: Create mission under project.
- **`GET /api/v1/missions/project/:projectId`**: Get project missions.

---

## Habitat CAD & Versioning Endpoints (`/api/v1/habitats`)

- **`POST /api/v1/habitats`**: Provision new habitat + initial v1.0 version.
- **`POST /api/v1/habitats/:id/versions`**: Commit new Git-style design version ($v2, v3$).
- **`GET /api/v1/habitats/:id/versions`**: Get version commit history for branch (`?branch=main`).

---

## Physics Engine Endpoints (`http://localhost:4001/api/v1/physics`)

- **`POST /api/v1/physics/simulate`**: Execute multi-module physics simulation (`?agency=NASA_STD_3001&units=SI_METRIC`).
- **`POST /api/v1/physics/jobs`**: Submit async long-running simulation job (`202 Accepted`).
- **`GET /api/v1/physics/jobs/:jobId`**: Poll async job status.
- **`POST /api/v1/physics/compare-scenarios`**: Compare side-by-side scenarios.
