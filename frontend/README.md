# Gogari Dashboard (frontend)

Next.js 14 · React 18 · Tailwind 3 · Framer Motion · Lucide. Same stack and brand tokens as the Gogari website, so the two can share components later.

```
dashboard/
├── frontend/   ← this folder (Next.js)
├── backend/    ← Laravel (next step)
└── database    ← MySQL (migrations live in backend/)
```

## Run

```bash
cd dashboard/frontend
cp .env.example .env.local
npm install
npm run dev          # http://localhost:3001  (the website keeps port 3000)
```

`/` is a sign-in screen with a **Preview as** switcher. Inside the dashboard, use the Buyer / Seller / Admin switch in the top bar. **⌘K / Ctrl+K** opens the command palette.

## What is built (37 screens)

**Buyer** `/buyer`: overview with live order tracker · orders (split per shop, tracker, cancel, invoice, reorder) · wishlist · addresses · reviews · help & support tickets · notifications · settings.

**Seller** `/seller`: overview (period switch, revenue chart, attention list, order pipeline, top products, low stock) · analytics (funnel, categories, repeat buyers) · orders (tabs, bulk actions, confirm → pack → ship with tracking → delivered) · products (grid/table, edit drawer, show/hide) · add product (4-step wizard with live preview) · inventory (steppers + unsaved-changes bar) · deals (today's deals, discount slider, campaigns) · delivery charges (per city, other cities, free-from, days, live checkout simulator, same rule as the website) · reviews (reply) · earnings & payouts · shop profile & verification · notifications · settings.

**Admin** `/admin`: overview (GMV, commission, status donut, approvals queue, activity) · seller applications (approve / reject with reason) · shops (verify, suspend, commission) · customers (block) · all orders · all products (moderate) · reviews (moderate) · catalogue (categories, occasions, campaigns) · home page editor (drag to reorder banners, tiles, trending) · payouts + commission ledger · support · reports · staff & permission matrix · audit log · platform settings.

## Design system

- Tokens: `tailwind.config.ts` (`gg-*` palette identical to the site; `gg-gold-deep` is the text-safe gold).
- Fonts: Inter (UI) + Cormorant Garamond (headings, big numbers), loaded in `app/layout.tsx` the same way as the site.
- `components/ui`: Card, Badge, Button, Toggle, Segmented, Chip, form fields, Drawer, Modal, Toast, SaveBar, DataTable, StatCard.
- `components/charts`: hand-built SVG Area / Bar / Donut / Sparkline / HBars (no chart library).
- Motion: page transitions (`template.tsx`), staggered reveals, count-up numbers, sliding nav pill and segmented pill (`layoutId`), spring drawers, drag reorder. Respects `prefers-reduced-motion`.

## Data today vs. Laravel next

Everything comes from `lib/mock.ts` (plus `lib/data.ts` and `lib/delivery.ts`, copied from the website). Actions such as confirming an order or hiding a product only change local state and reset on reload. When the API exists, replace each mock export with a fetch and each local `setState` action with a mutation.

Roles are separated by route (`/buyer`, `/seller`, `/admin`). Real access control must be enforced by Laravel (Sanctum + policies), with a Next middleware redirecting by role.

### Suggested API map (for the backend step)

| Area | Endpoints |
|---|---|
| Auth | `POST /login`, `POST /logout`, `GET /me` |
| Buyer | `GET /buyer/orders`, `POST /orders/{id}/cancel`, `CRUD /buyer/addresses`, `GET/DELETE /buyer/wishlist`, `GET/POST /buyer/reviews`, `GET/POST /tickets` |
| Seller | `GET /seller/stats?period=`, `GET /seller/orders`, `PATCH /seller/orders/{id}/parts/{part}` (status, tracking), `CRUD /seller/products`, `PATCH /seller/inventory`, `PUT /seller/delivery`, `POST /reviews/{id}/reply`, `GET /seller/payouts`, `PUT /seller/shop` |
| Admin | `GET /admin/stats`, `GET/PATCH /admin/applications/{id}`, `PATCH /admin/sellers/{id}`, `GET /admin/customers`, `GET /admin/orders`, `PATCH /admin/products/{id}`, `CRUD /admin/categories`, `PUT /admin/storefront`, `GET/POST /admin/payouts`, `GET /admin/reports/{type}`, `CRUD /admin/staff`, `GET /admin/audit-logs`, `PUT /admin/settings` |

Main tables: users (with role), shops, shop_delivery_rates, categories and subcategories, products (variants, images), orders → order_parts (one per shop, with status and tracking) → order_items, addresses, wishlists, reviews, tickets and messages, payouts, seller_applications, staff roles and permissions, audit_logs, notifications, storefront_blocks.
