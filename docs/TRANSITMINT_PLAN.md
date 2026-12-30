# TransitMint — Architecture, Features, Technologies & Folder Structure

> **Vision:** TransitMint is a smart public transit companion and digital pass wallet built with Flutter. Commuters can mint and manage digital bus/metro/rail passes, plan multi-modal routes, check live arrivals, pay fares via QR/NFC, track trip history, and monitor commute savings and carbon offset.

---

## 1. Architecture Overview

TransitMint follows a **Feature-First Clean Architecture** so each domain module (`wallet`, `passes`, `routes`, `trips`, `profile`, `auth`) stays decoupled, testable, and easy to evolve across iterative prompts.

```mermaid
flowchart TD
    UI["Presentation Layer (Screens, Widgets, Theme)"]
    State["Application / State Layer (Controllers, Notifiers / Providers)"]
    Domain["Domain Layer (Entities, Use Cases, Repository Contracts)"]
    Data["Data Layer (Repository Impls, Remote API, Local Cache, Mock Sources)"]
    Ext["External Services (Transit GTFS/REST API, Payment Gateway, Maps, Local DB)"]

    UI --> State
    State --> Domain
    Domain --> Data
    Data --> Ext
```

### Layer Responsibilities
- **Presentation (`screens/`, `widgets/`, `theme/`):** Pure UI rendering, navigation, form validation, animations, and responsive layout (Android, iOS, Web).
- **Application / State (`providers/` / `controllers/`):** Reactive state management, loading/error states, and orchestration between UI and domain services.
- **Domain (`models/`, `services/` / `repositories/`):** Immutable Dart data models, business rules (fare calculation, pass validity, discount eligibility, CO₂ savings), and abstract repository interfaces.
- **Data (`data/`):** Concrete implementations for local persistence (offline-first pass caching), mock/seed data for development, and REST/GTFS API adapters for live data.

### Key Architectural Principles
- **Offline-First Passes:** Active transit passes and QR payloads are cached locally so commuters can board even without cellular connectivity.
- **Repository Pattern:** UI never talks directly to HTTP clients or storage; swapping mock data for live APIs requires changing only the data layer.
- **Immutable State:** Predictable UI updates and easier unit/widget testing.
- **Design System Driven:** Centralized Material 3 theme tokens (colors, typography, spacing, dark/light modes).

---

## 2. Core Features

### A. Onboarding & Authentication
- Splash screen with TransitMint branding and session check
- Interactive onboarding carousel highlighting passes, routes, and eco-savings
- Sign in / Sign up / Guest demo mode
- Biometric lock option (Face ID / Fingerprint) for wallet actions

### B. Home Dashboard
- Greeting, active pass quick-card with tap-to-show QR code
- Wallet balance with quick **Top Up** and **Mint Pass** actions
- Live nearby stops and next departures
- Quick search bar for routes/destinations
- Recent trips & commute summary (spent this week, CO₂ saved)

### C. Digital Pass Minting & Management
- Mint new transit passes: **Single Ride**, **Day Pass**, **Weekly**, **Monthly**, **Student/Senior**
- Zone/mode selector (Metro, Bus, Rail, Multi-modal)
- Active pass card with animated QR code, countdown/expiry bar, and offline indicator
- Pass renewal, pause, and transfer/share history
- Receipts and downloadable fare summaries

### D. Transit Wallet & Payments
- Balance display and transaction ledger (top-ups, fares, refunds, rewards)
- Quick top-up presets and auto-reload threshold toggle
- Promo codes & commuter reward points redemption
- Payment method management (UPI, Cards, Net Banking — mocked safely for dev)

### E. Route Planner & Live Arrivals
- Origin-to-destination search with saved locations (Home, Work, Campus)
- Multi-modal route comparison (fastest, cheapest, fewest transfers, lowest CO₂)
- Step-by-step trip itinerary with stop counts, platform info, and estimated fare
- Line status badges (On Time, Delayed, Service Alert)
- Interactive map placeholder / map view integration

### F. Trip History & Eco Analytics
- Filterable trip log (by date, mode, fare, route)
- Detailed trip receipt view (boarding/alighting stop, timestamp, fare breakdown)
- Monthly spending chart and mode-split breakdown
- Carbon footprint saved vs. driving a private car

### G. Alerts & Profile Settings
- Push/in-app service alerts and pass expiry reminders
- Notification preferences (delays, low balance, promotions)
- Theme switcher (Light / Dark / System)
- Language & accessibility settings (high contrast, larger text)
- Help center, FAQs, and fare rules

---

## 3. Technology Stack

Aligned with the existing Flutter project in `Source-Code/` (Dart SDK `^3.14.3`).

| Category | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | Flutter (Android, iOS, Web) | Cross-platform UI & single codebase |
| **Language** | Dart (`^3.14.3`) | Strong typing, null safety, async/await |
| **UI System** | Material 3 (`material_ui`) | Consistent components, theming, adaptive layouts |
| **State Management** | `ChangeNotifier` / `ValueNotifier` (or `riverpod` / `provider`) | Lightweight, reactive app state |
| **Navigation** | Flutter Navigator 2.0 / `go_router` | Typed routes, deep linking, bottom-nav shell |
| **QR Codes** | `qr_flutter` | Render scannable offline digital pass QR codes |
| **Local Storage** | `shared_preferences` / `hive` (or `sqflite`) | Offline caching for passes, prefs, and trip history |
| **Networking** | `http` / `dio` | REST API & GTFS feed consumption |
| **Charts & Visuals** | `fl_chart` (or custom painters) | Spending trends and CO₂ savings charts |
| **External Links** | `url_launcher` *(already installed)* | Help links, transit authority notices, receipts |
| **Testing** | `flutter_test`, `flutter_lints` *(already installed)* | Unit, widget, and integration tests |
| **Backend (Future)** | Firebase / Supabase / Node.js REST API | Auth, cloud sync, real-time alerts, payments |

---

## 4. Folder Structure

```text
Common-Template/
├── .gitignore
├── README.md
├── docs/
│   └── TRANSITMINT_PLAN.md          # Architecture & implementation plan
├── assets/
│   └── screenshots/                 # App screenshots & documentation assets
└── Source-Code/
    ├── pubspec.yaml                 # Dependencies & asset registration
    ├── analysis_options.yaml        # Lint rules
    ├── assets/
    │   ├── images/                  # Brand logos, onboarding illustrations
    │   └── icons/                   # Custom transit mode icons
    ├── lib/
    │   ├── main.dart                # App entry point & bootstrap
    │   ├── app.dart                 # MaterialApp, theme, router & bottom nav shell
    │   ├── core/
    │   │   ├── constants/           # App constants, spacing, keys, route names
    │   │   ├── theme/               # Color palette, typography, light/dark ThemeData
    │   │   ├── utils/               # Currency/date formatters, fare & CO₂ calculators
    │   │   └── widgets/             # Reusable UI (buttons, cards, badges, empty states)
    │   ├── data/
    │   │   ├── local/               # Local storage / offline cache adapters
    │   │   ├── remote/              # API client & endpoints (ready for backend)
    │   │   └── mock/                # Seed data (routes, stops, passes, trips, txns)
    │   ├── models/
    │   │   ├── user_model.dart
    │   │   ├── transit_pass.dart
    │   │   ├── wallet_transaction.dart
    │   │   ├── route_plan.dart
    │   │   ├── stop_info.dart
    │   │   ├── trip_record.dart
    │   │   └── service_alert.dart
    │   ├── state/
    │   │   └── transit_store.dart   # Central app state (passes, wallet, trips, theme)
    │   └── features/
    │       ├── onboarding/          # Splash & onboarding carousel screens
    │       ├── auth/                # Login, signup & guest entry screens
    │       ├── home/                # Dashboard, active pass card, quick actions
    │       ├── passes/              # Pass catalog, mint flow, active QR pass view
    │       ├── wallet/              # Balance, top-up flow, transactions, promos
    │       ├── routes/              # Search, route comparison, itinerary, live status
    │       ├── trips/               # Trip history, receipts, spending & CO₂ analytics
    │       ├── alerts/              # Service alerts & expiry notifications
    │       └── profile/             # Account, saved places, theme & settings
    └── test/
        ├── unit/                    # Model, fare calculator & state tests
        └── widget_test.dart         # Core navigation & widget tests
```

---

## 5. Core Data Models

- **`UserProfile`**: `id`, `name`, `email`, `membershipTier`, `savedPlaces`, `rewardPoints`
- **`TransitPass`**: `id`, `type` (Single/Day/Weekly/Monthly/Student), `modes`, `zones`, `price`, `issuedAt`, `expiresAt`, `qrToken`, `status` (Active/Expired/Paused)
- **`WalletTransaction`**: `id`, `title`, `type` (TopUp/Fare/PassPurchase/Refund), `amount`, `timestamp`, `paymentMethod`
- **`StopInfo`**: `id`, `name`, `code`, `modes`, `nextArrivals`, `distanceKm`, `isAccessible`
- **`RoutePlan`**: `id`, `origin`, `destination`, `durationMin`, `fare`, `transfers`, `co2Kg`, `legs`, `status`
- **`TripRecord`**: `id`, `mode`, `lineName`, `fromStop`, `toStop`, `boardedAt`, `fare`, `co2SavedKg`
- **`ServiceAlert`**: `id`, `lineName`, `severity` (Info/Warning/Disruption), `message`, `updatedAt`

---

## 6. Security, Offline & Quality Checklist
- Never store raw card numbers or secrets in local storage or Git.
- Generate short-lived / signed tokens for QR pass payloads in production.
- Cache active passes locally for seamless offline boarding.
- Add unit tests for fare calculation, pass expiration, and wallet balance updates.
- Keep commits small and atomic after every prompt.

---

## 7. High-Level Roadmap (Iterative Prompts)
1. **Prompt 1:** Architecture, features, tech stack & folder structure plan *(this document)*
2. **Branding & Theme:** Rename/rebrand project to TransitMint, Material 3 light/dark theme, logo & design tokens
3. **Models & Mock Data:** Core data models, fare/CO₂ utilities, seed transit data, central state store
4. **Onboarding & Auth:** Splash, onboarding slides, login/signup/guest flow
5. **App Shell & Home:** Bottom navigation, dashboard, active pass card, nearby stops, quick search
6. **Passes & Minting:** Pass catalog, zone/mode selector, mint flow, interactive QR pass viewer
7. **Wallet & Payments:** Balance card, top-up flow, auto-reload, transaction ledger, promo codes
8. **Route Planner:** Destination search, saved places, multi-modal comparison, itinerary & alerts
9. **Trips & Analytics:** Trip history, filters, detailed receipts, spending & CO₂ charts
10. **Profile, Alerts & Polish:** Notifications, theme toggle, settings, accessibility, unit & widget tests, final documentation
