# Specification

## Summary
**Goal:** Build a grocery e-commerce storefront with a product catalog, cart, checkout, and order history backed by a persistent Motoko canister API.

**Planned changes:**
- Implement backend data model and API for products and orders, including stable storage so data persists across canister upgrades.
- Seed the backend with at least 20 grocery products across at least 4 categories, each with name, description, category, price, unit, and imageKey.
- Build catalog UI with product grid/list (image, name, price/unit), category filtering, text search, and Add to Cart controls.
- Implement cart UI with quantity adjustments, item removal, subtotal/estimated total, and local persistence (e.g., localStorage).
- Add checkout flow to collect delivery details, validate inputs, create an order via the backend, then clear the cart and show confirmation with order id and summary.
- Add an Orders page showing the current user’s past orders (newest first) with status, totals, timestamps, and line-item summary.
- Apply a cohesive grocery-themed Tailwind design system with consistent layout/navigation and a distinctive non-blue/non-purple primary palette.
- Use React Query for all backend reads/writes and provide loading, empty, and error states across catalog, checkout, and orders screens.
- Include and reference generated static images from `frontend/public/assets/generated` (hero/banner and product placeholder), without serving images through the backend.

**User-visible outcome:** Users can browse and search/filter grocery products, add items to a persistent cart, complete checkout to place an order, see an order confirmation, and review their past orders in a themed storefront UI.
