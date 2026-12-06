---
name: backend-architecture
description: Apply the project's DDD and Clean Architecture rules when changing apps/server, apps/worker, or shared backend packages.
---

# Backend architecture

Use this skill before modifying any backend code under `apps/server`, `apps/worker`, or a package used by both applications.

The project uses NestJS with DDD and Clean Architecture. Preserve the dependency direction, keep business rules in the domain, and treat the current codebase as the source of local conventions.

Read [references/backend-architecture.md](references/backend-architecture.md) before implementing or reviewing a backend change. It defines the folder hierarchy, responsibilities, aggregate guidance, Nest module composition, HTTP response/presenter rules, Prisma mapper rules, HTTP error mapping, and test conventions.

The following are mandatory local conventions, not optional style preferences:

- JSON responses that expose entities or projections use a named presenter and a semantic response envelope;
- every Prisma persistence write crosses a mapper, including injectable Prisma test factories;
- controllers map `Either` errors locally, without catch-all `try/catch` blocks;
- controller tests are HTTP E2E tests, with authentication and scenario data created inside each test;
- external services are real integrations in E2E tests; unavailable integrations remain explicit `test.todo` items instead of in-memory substitutes.

When the existing code conflicts with these rules, preserve unrelated user changes and call out the conflict. Fix it only when the requested change includes the correction. The known legacy deviation currently documented by the project is the `EditBotUseCase` entity-copy pattern. The document-processing subscriber currently follows the semantic name `OnDocumentProcessingRequested`.
