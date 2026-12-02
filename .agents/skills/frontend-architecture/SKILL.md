---
name: frontend-architecture
description: Apply the project's frontend placement and sharing rules when changing frontend applications or shared UI packages.
---

# Frontend architecture

Use this skill before modifying frontend code when deciding where a component, hook, helper, or type belongs, or when deciding whether code should be shared between applications.

The central rule is to keep code close to its consumers and promote it only when reuse is real:

```text
one consumer → local colocated folder
same feature or application → nearest common frontend folder
multiple frontend applications → shared frontend package
```

Read [references/frontend-architecture.md](references/frontend-architecture.md) before implementing or reviewing a frontend change. It defines the project's application boundaries, folder names, route colocation convention, shared-package boundary, and the relationship between `web` and `widget`.

Do not import an application's internal source into another application just to reuse behavior. If an application is consumed as a product artifact, use its public contract. If source-level components, hooks, or logic are shared, extract those parts into an appropriate frontend package.

For server communication in frontend applications, also follow these boundaries:

- Direct HTTP calls belong in `src/api`.
- Each HTTP operation belongs in its own module/file.
- API modules may contain request/response validation and contracts, but must not import React or TanStack Query.
- TanStack Query hooks consume API modules and own queries, mutations, query keys, and invalidations.
- Components must not call `fetch` or configure TanStack Query queries/mutations directly.
- Router/UI hooks such as `useMatchRoute` remain separate from the server-state layer and may stay with the layout components that use them.
- External SDKs such as Better Auth remain in their existing clients until an explicit migration is requested.
- `packages/ui` must not contain application-specific API modules.

## URL state and route parameters

- Route path parameters and validated search parameters are URL state, not ordinary component state.
- Components that are exclusively owned by a route and need URL state should read it directly through a typed route API, such as `getRouteApi(...).useParams()` and `getRouteApi(...).useSearch()`.
- Do not pass unchanged route parameters or search parameters through props merely to propagate URL state from the route component to its route-scoped children.
- A route-scoped component that owns URL-driven behavior may use `useNavigate` to update the corresponding route search parameters directly.
- Keep props for derived values, explicit actions, component-local data, or components that are generic/reusable outside that route.
- Route-scoped components may call `getRouteApi(...)` directly in each file; do not create a parent route API helper merely to propagate URL state. Only introduce a helper when it provides a clear, material benefit beyond avoiding a repeated route path.

For every asynchronous query that renders server data, the consuming feature must provide both states explicitly:

- a loading state built with the project's `Skeleton` component;
- the loading composition must preserve the loaded content hierarchy whenever those elements exist: use Skeletons only for values that come from the request, keep static titles, subtitles, input labels, and hints visible, and keep loading buttons/controls in the same place with their static text visible;
- an error state rendered by a dedicated error component, with retry when the query exposes `refetch`.
- queries that return collections or option data must also provide a dedicated empty state when the successful response has no items; this applies to tables, lists, cards, selects, and comboboxes, and the empty state must remain distinct from loading and error;
- a select or combobox whose options come from a query must show an explicit empty message/component when no options are available instead of rendering a blank menu.

Do not leave the page, tab, panel, or list content blank while a query is pending or after it fails. Keep loading and error components in the closest folder to their consumer (for example, the route's `-components/` folder); promote them only when the same state component is actually reused by multiple consumers.
