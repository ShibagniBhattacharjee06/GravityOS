# GravityOS Security & Compliance Specification

## Security Measures

1. **Authentication**: JWT access tokens (15-min expiration) + Refresh token rotation + Google OAuth 2.0 verification.
2. **Password Hashing**: `bcryptjs` with salt round factor 12.
3. **SQL Injection Prevention**: Parameterized queries across all database access layers.
4. **Optimistic Locking**: Prevents concurrent write collisions (`version_lock`).
5. **Request Tracking**: Every request is tagged with a unique `x-request-id` UUID.
6. **Soft Delete**: Preserves audit trails via `deleted_at` timestamps.
