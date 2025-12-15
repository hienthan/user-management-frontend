# Testing Guide

This project uses **Vitest** for unit testing with automatic watch mode.

## Test Scripts

- `pnpm test` - Run tests once
- `pnpm test:watch` - Run tests in watch mode (automatically re-runs on file changes)
- `pnpm test:ui` - Run tests with UI interface
- `pnpm test:coverage` - Run tests with coverage report

## Test Files

Tests are located alongside the source files with `.test.ts` extension:

- `app/stores/auth.test.ts` - Tests for authentication store
- `app/stores/user.test.ts` - Tests for user management store
- `app/composables/useApi.test.ts` - Tests for API composable

## Watch Mode

Watch mode is enabled by default in `vitest.config.ts`. When you run `pnpm test:watch`, Vitest will:

- Automatically detect file changes
- Re-run only affected tests
- Show results in real-time

## Running Tests

```bash
# Run all tests once
pnpm test

# Run tests in watch mode (recommended during development)
pnpm test:watch

# Run tests with UI
pnpm test:ui

# Generate coverage report
pnpm test:coverage
```

## Test Structure

Each test file follows this structure:

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest'

describe('Feature Name', () => {
  beforeEach(() => {
    // Setup before each test
  })

  it('should do something', () => {
    // Test implementation
  })
})
```

## Mocking

The test setup (`app/test-setup.ts`) provides global mocks for:
- `useRuntimeConfig` - Nuxt runtime config
- `navigateTo` - Nuxt navigation
- `$fetch` - HTTP client
- `useApi` - API composable

Store tests mock the `useApi` composable to avoid making real API calls.

