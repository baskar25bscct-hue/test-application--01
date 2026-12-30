# TransitMint v1.0.0 Release Notes

## Overview
**TransitMint v1.0.0** delivers a React Native (Expo + TypeScript) Android application paired with a **FastAPI + SQLite** backend for cold-chain refrigerator monitoring, temperature logging, safety classification, alerting, reporting, and role-based access control.

## Highlights
- **Authentication & RBAC:** Splash, onboarding, validated registration, salted-hash login with brute-force lockout, logout, and **Administrator vs. Regular User** permissions
- **Dashboard & Unit Management:** Live refrigerator cards, KPIs, alert acknowledgement, Add/View/Edit/Delete units, search, and status/door filters
- **Temperature Logging & Safety Engine:** Date/time/note logging, configurable food safety thresholds, live unsafe-temperature warnings, and Critical save confirmations
- **Analytics & Testing Tools:** History filters, temperature trend chart & averages, sensor reading simulator, heads-up alert notifications, and filterable activity/audit log
- **Reports:** Downloadable/shareable **PDF** report payloads and Excel-ready **UTF-8 CSV** exports (with formula-injection escaping)
- **Backend:** FastAPI REST API + SQLite database with automatic seeding and unit tests

## Demo Credentials
| Role | Email | Password |
| :--- | :--- | :--- |
| Administrator | `aarav@transitmint.app` | `Mint@2026` |
| Regular User | `priya@transitmint.app` | `User@2026` |

## Verification Summary
- `python -m py_compile backend/database.py backend/main.py backend/test_database.py` — **Passed**
- `python -m unittest backend/test_database.py -v` — **2/2 passed**
- TypeScript relative import check across `transitmint-app/` — **42/42 resolved**

## Getting Started
- **Backend:** see [backend/README.md](backend/README.md)
- **Android APK:** see [transitmint-app/ANDROID_BUILD.md](transitmint-app/ANDROID_BUILD.md)
