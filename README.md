# Route E-Commerce — Wishlist Screen

TypeScript + React implementation of the **Route E-Commerce App** Wishlist screen with **Clean Architecture**, **Route REST API integration**, **typed error handling**, and **unit tests**.

## Architecture

Strict inward dependency flow: `presentation → domain ← data`

```text
src/
├── domain/
│   ├── entities/WishlistItem.ts         # Core product entity & price/discount helpers
│   ├── errors/AppError.ts               # Typed AppError codes & user-friendly messages
│   ├── result/Result.ts                 # Discriminated Result<T, E> union (no uncaught throws)
│   ├── repositories/WishlistRepository.ts
│   └── usecases/                        # Get, Add, Remove wishlist & AddToCart use cases
├── data/
│   ├── models/WishlistApiDtos.ts        # Route REST API DTO contracts
│   ├── mappers/WishlistMapper.ts        # Strict runtime validation & DTO -> Entity mapping
│   ├── datasources/
│   │   ├── WishlistDataSource.ts
│   │   ├── WishlistApiDataSource.ts     # Fetch client with timeout, AbortController, HTTP mapping
│   │   └── WishlistMockDataSource.ts    # Realistic demo data + error simulation
│   ├── repositories/WishlistRepositoryImpl.ts
│   └── __tests__/wishlist.test.ts       # Vitest unit tests
└── presentation/
    ├── hooks/useWishlist.ts             # Loading/success/empty/error states, optimistic remove + rollback
    ├── components/                      # Header, Card, Skeleton, Empty, Error, BottomNav, Modal, Toast
    └── styles/wishlist.css              # Route E-Commerce palette (#004182, #06004F, Poppins)
```

## Route E-Commerce API Endpoints

Base URL: `https://ecommerce.routemisr.com/api/v1`

| Action | Method & Path | Headers | Body |
| --- | --- | --- | --- |
| Get wishlist | `GET /wishlist` | `token: <JWT>` | — |
| Add to wishlist | `POST /wishlist` | `token: <JWT>` | `{ "productId": "..." }` |
| Remove from wishlist | `DELETE /wishlist/:productId` | `token: <JWT>` | — |
| Add to cart | `POST /cart` | `token: <JWT>` | `{ "productId": "..." }` |

## Error Handling Strategy

- Every repository call returns `Promise<Result<T, AppError>>` — raw exceptions never leak to UI components.
- Typed `AppErrorCode`: `NETWORK_ERROR`, `TIMEOUT_ERROR`, `UNAUTHORIZED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404), `VALIDATION_ERROR` (400/422), `SERVER_ERROR` (5xx), `PARSE_ERROR`, `ABORTED`, `UNKNOWN_ERROR`.
- **Optimistic removal with rollback**: removing a wishlist item updates the UI immediately, offers an **Undo** toast, and restores the item at its exact previous index if the API call fails.
- **Request cancellation & timeouts**: `AbortController` cancels stale loads on unmount/refresh and enforces a 10-second timeout per HTTP call.
- **Runtime DTO validation**: malformed JSON or missing required fields (`_id`, `title`, valid `price`) become explicit `PARSE_ERROR` results.

## Running Locally

```bash
npm install
npm run dev       # Start dev server (default: Demo Mock Data mode)
npm test          # Run unit tests (Vitest)
npm run typecheck # Strict TypeScript check
npm run build     # Production build
```

### Switching to Live API

Copy `.env.example` to `.env` and set `VITE_ROUTE_API_TOKEN`, **or** click the **Demo API** pill in the app header to paste your JWT token and switch to **Live Route API**.

### Demo Video Recording Checklist

Open the running app at `http://localhost:5173` and record your screen demonstrating:
1. Initial shimmer skeleton loading into the wishlist items.
2. Search filtering (type `"nike"` or `"sony"`, then clear search).
3. Clicking **Add to Cart** (loading spinner → green **Added** confirmation → header cart badge increments).
4. Clicking the heart icon to remove an item → **Undo** toast restores it.
5. Clicking the **Demo API** pill → selecting **500 Server error** → **Apply & Reload** to demonstrate the typed `SERVER_ERROR` state with technical details & **Try Again**.
6. Switching back to **No error (Healthy)** or **Live Route API** (with empty token to demonstrate `401 Unauthorized`).
