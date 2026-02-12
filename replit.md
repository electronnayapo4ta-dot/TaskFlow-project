# TaskFlow

## Overview

TaskFlow is a cross-platform todo/task management app built with Expo (React Native) for the frontend and Express.js for the backend. The app allows users to create, manage, and categorize tasks with features like swipe-to-delete, haptic feedback, and category filtering. Currently, task data is stored locally on-device using AsyncStorage, while the backend has a PostgreSQL-ready schema (via Drizzle ORM) with a user model — though the server-side storage is currently using an in-memory implementation.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (Expo / React Native)

- **Framework**: Expo SDK 54 with React Native 0.81, using the new architecture (`newArchEnabled: true`) and React Compiler experiment
- **Routing**: Expo Router (file-based routing) — screens live in the `app/` directory. Currently a single-screen app (`app/index.tsx`) with a Stack navigator
- **State Management**: Local component state with React hooks. React Query (`@tanstack/react-query`) is configured and available for server-state management but not heavily used yet since data is stored locally
- **UI Components**: Custom components in `components/` — TodoItem (with swipe-to-delete via react-native-gesture-handler and react-native-reanimated), CategoryChip, AddTodoSheet (modal), CategoryManager (modal)
- **Fonts**: Inter font family (400, 500, 600, 700 weights) loaded via `@expo-google-fonts/inter`
- **Styling**: StyleSheet-based with a centralized color palette in `constants/colors.ts` using a teal/slate design system
- **Platform Support**: iOS, Android, and Web. Platform-specific handling exists (e.g., haptics disabled on web, keyboard handling differences)

### Local Data Storage

- **Technology**: `@react-native-async-storage/async-storage` for on-device persistence
- **Data Model**: Todos have id, text, status (Pending/Completed), category, and createdAt timestamp. Categories are a simple string array with defaults (Urgent, Shopping, Travel, Work, Personal)
- **Location**: `lib/storage.ts` contains all CRUD helpers for loading/saving todos and categories

### Backend (Express.js)

- **Server**: Express 5 running on the same Replit instance, located in `server/`
- **Entry Point**: `server/index.ts` — sets up CORS (allowing Replit domains and localhost), serves static files in production
- **Routes**: `server/routes.ts` — currently minimal, designed for `/api` prefixed routes
- **Storage Layer**: `server/storage.ts` — defines an `IStorage` interface with user CRUD methods. Currently uses `MemStorage` (in-memory Map), designed to be swapped for database-backed storage

### Database Schema (Drizzle ORM)

- **Schema Location**: `shared/schema.ts` — shared between frontend and backend via path alias `@shared/*`
- **Current Tables**: `users` table with id (UUID, auto-generated), username (unique), and password fields
- **ORM**: Drizzle ORM with PostgreSQL dialect. Drizzle-Zod used for insert schema validation
- **Config**: `drizzle.config.ts` expects `DATABASE_URL` environment variable. Migrations output to `./migrations`
- **Note**: The database schema exists but isn't actively connected to the app's todo functionality yet. The todo data lives in AsyncStorage on the client side. When PostgreSQL is provisioned, run `npm run db:push` to sync the schema

### Build & Development

- **Dev Mode**: Two processes run simultaneously — `expo:dev` for the Expo dev server and `server:dev` for the Express API server (using tsx)
- **Production Build**: `expo:static:build` creates a static web bundle, `server:build` bundles the server with esbuild, `server:prod` runs the production server
- **Path Aliases**: `@/*` maps to project root, `@shared/*` maps to `./shared/*`

## External Dependencies

### Core Runtime
- **Expo SDK 54**: React Native framework and build tooling
- **Express 5**: Backend HTTP server
- **PostgreSQL** (via `pg` package): Database driver, requires `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe SQL query builder and schema management

### Key Frontend Libraries
- **React Query**: Server state management and caching
- **React Native Reanimated**: Smooth animations (used in swipe-to-delete)
- **React Native Gesture Handler**: Touch gesture handling
- **React Native Keyboard Controller**: Keyboard-aware input handling
- **Expo Haptics**: Tactile feedback on native platforms
- **AsyncStorage**: Local key-value storage for todos and categories

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string (required for database operations)
- `EXPO_PUBLIC_DOMAIN`: Public domain for API requests from the Expo app
- `REPLIT_DEV_DOMAIN`: Replit development domain (auto-set by Replit)
- `REPLIT_DOMAINS`: Comma-separated list of allowed domains for CORS