# Route E-Commerce — Wishlist (React Native CLI)

Bare **React Native CLI** (Android & iOS) implementation of the **Route E-Commerce App** Wishlist screen with **Clean Architecture**, **Route REST API integration**, **typed error handling**, **SVG icons (`react-native-svg`)**, and **Jest unit tests**.

## Architecture

```text
src/
├── assets/                          # Product photos (.jpg)
├── domain/
│   ├── entities/WishlistItem.ts     # Core product entity
│   ├── errors/AppError.ts           # Typed AppError codes & HTTP mapping
│   └── repositories/WishlistRepository.ts
├── data/
│   ├── datasources/WishlistApiDataSource.ts # Demo mock + live Route API client
│   └── repositories/WishlistRepositoryImpl.ts
└── presentation/
    ├── theme/colors.ts              # Route E-Commerce palette (#004182, #06004F)
    ├── utils/formatPrice.ts
    ├── hooks/useWishlist.ts         # Loading, refresh, optimistic remove + undo, move to cart
    └── components/
        ├── icons.tsx                # Inline Figma SVG icons via react-native-svg
        ├── SkeletonCard.tsx         # Animated shimmer loading placeholder
        ├── WishlistCard.tsx         # Product card with shadow heart & Add to Cart state
        ├── ApiSettingsModal.tsx     # Bottom-sheet modal for Demo/Live API & error simulator
        └── WishlistScreen.tsx       # Header, search, FlatList, states, toast, bottom nav
```

## Route E-Commerce API Endpoints

Base URL: `https://ecommerce.routemisr.com/api/v1`

- `GET /wishlist` (header `token: <JWT>`)
- `DELETE /wishlist/:productId` (header `token: <JWT>`)
- `POST /cart` (header `token: <JWT>`, body `{ "productId": "..." }`)

## Running Locally

```bash
npm install
npm start          # Start Metro bundler
npm run android    # Build & run on Android emulator or device
npm run ios        # Build & run on iOS simulator (macOS only)
npm test           # Run Jest unit tests
npx tsc --noEmit   # Strict TypeScript check
```

> **Note:** On Windows, `android/local.properties` points directly to your local Android SDK (`%LOCALAPPDATA%\Android\Sdk`). Make sure an Android emulator is running or a USB device is connected before running `npm run android`.

## Features

- Initial animated skeleton loading state into wishlist cards.
- Live search filtering (title or color label) with clear button.
- Pull-to-refresh (`RefreshControl`).
- Optimistic remove from wishlist with **Undo** toast & automatic rollback on server error.
- **Add to Cart** spinner → green **Added ✓** confirmation → header cart badge increment.
- Tap the **Demo API** pill in the header to simulate `500 Server Error`, `401 Unauthorized`, `404 Not Found`, `Network Offline`, `Rollback on Delete`, or switch to **Live Route API** with your JWT token.
