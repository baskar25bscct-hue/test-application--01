# Changelog

All notable changes to **TransitMint** are documented in this file.

## [1.0.0] - 2026-12-30

### Added
- Architecture, features, technology stack, and folder structure plan (`docs/TRANSITMINT_PLAN.md`)
- React Native + Expo (`~58.1.5`) + TypeScript (`~6.0.3`) Android project setup (`transitmint-app/`)
- Modern mobile UI design system and modular components (`tokens.ts`, `BottomTabBar`, `HeaderBar`, `ActivePassCard`, `WalletSummaryCard`, `NearbyStopsSection`, `RecentTripsSection`, `QRPassModal`)
- Animated splash screen and 3-slide swipeable onboarding flow
- Secure user registration with input sanitization, validation, and live password strength meter
- Secure login, salted password verification, session expiry (1 hr), brute-force lockout, and logout
- Cold-chain refrigerator monitoring dashboard with KPIs, temperature alerts, status badges, and unit details modal
- Full refrigerator CRUD management (Add, View, Edit, Delete) with automatic status classification
- Temperature logging with date (`YYYY-MM-DD`), time (`HH:MM`), notes, and live safe-range preview
- Configurable food safety classification rules (`Chilled`, `Deli`, `Biologics/Vaccines`, `Frozen`) with live rule tester
- Real-time unsafe temperature warning banners and critical-save confirmation alerts
- Temperature history audit trail with search, date range, status, and unit filters
- Zero-dependency temperature trend chart, averages, and rising/falling/stable insights
- Simulated refrigerator sensor reading generator (`normal`, `warning`, `critical`, `random`) for testing
- Animated heads-up mobile alert notification banner and notification service
- Centralized activity and system change audit logger with filterable modal viewer
- Downloadable/shareable PDF temperature report generator (HTML + share summary)
- Excel spreadsheet export (UTF-8 BOM CSV with formula-injection protection)
- Search and door/status filtering across refrigerators and temperature readings
- Role-based access control (RBAC) for **Administrator** and **Regular User** roles
- **FastAPI + SQLite** backend (`backend/`) with seeded demo accounts, REST API endpoints, and typed mobile `apiClient.ts`
- Backend unit test suite (`backend/test_database.py`)
- EAS Android APK build profiles (`transitmint-app/eas.json`) and build/test guide (`ANDROID_BUILD.md`)

### Fixed
- SQLite connection lifecycle in `backend/database.py` (wrapped in `@contextmanager` to prevent Windows file-lock/handle leaks)
- Removed large `apk/SkillFlow.apk` from Git tracking and expanded `.gitignore` to keep pushes fast
