# @itg/superset-embed-widget

Reusable selector-only Superset embed widget for backend-driven guest-token flow.

## Install

```bash
npm install @itg/superset-embed-widget @superset-ui/embedded-sdk
```

## Drop-in selector (`<superset-dashboard id="..."/>`)

```ts
import '@itg/superset-embed-widget/auto';
```

Then use in HTML:

```html
<superset-dashboard dashboardId="a8ec9da0-782f-4322-b88f-e642fc9ba5a6"></superset-dashboard>
```

You can also pass `id` instead of `dashboardId`:

```html
<superset-dashboard id="a8ec9da0-782f-4322-b88f-e642fc9ba5a6"></superset-dashboard>
```

## Angular simple integration (selector only)

Add a one-time import in `main.ts`:

```ts
import '@itg/superset-embed-widget/auto';
```

Then in any template:

```html
<superset-dashboard dashboardId="a8ec9da0-782f-4322-b88f-e642fc9ba5a6"></superset-dashboard>
```

By default, this calls backend `POST /api/Superset/GenerateGuestTokenByDashboardId` with `{ dashboardId }`.

## Contract expected from API

```json
{
  "id": "a8ec9da0-782f-4322-b88f-e642fc9ba5a6",
  "supersetDomain": "http://localhost:8088",
  "token": "...",
  "settingsJson": "{\"filters\":[...]}"
}
```

User filter endpoint is expected to return:

```json
{
  "settingsJson": "{\"filters\":[...]}"
}
```
