# Contributing to GravityOS

Thank you for helping build **GravityOS**, the AI-powered artificial gravity mission design platform!

## Development Guidelines

1. **Clean Architecture**: Maintain strict boundaries between `apps/web`, `apps/backend`, `apps/physics-engine`, `apps/ai-service`, and `packages/shared`.
2. **Physics Non-Calculating AI Rule**: The AI Service must **never** calculate physics equations directly. All physics outputs must originate from `apps/physics-engine`.
3. **TypeScript & Type Safety**: Ensure strict typing across shared packages and Zod DTO schemas.
4. **Git Versioning**: All CAD design changes must create a new version under `habitat_versions`.
