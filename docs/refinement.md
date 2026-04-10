# Phase 4: Refinement

## 4.1 Overview

This document defines the iterative improvement criteria to be applied after the initial implementation is complete. Each section maps to a specific quality attribute.

---

## 4.2 Performance Optimization

### Database Query Optimization
- [ ] Verify all N+1 queries are eliminated using Eloquent eager loading (`with()`)
- [ ] Confirm indexes are effective by running `EXPLAIN` on:
  - Dashboard aggregation queries
  - Request listing with status filter
  - Audit trail queries by request_id
  - Notification queries by user_id + read_at
- [ ] Add composite indexes if `EXPLAIN` shows full table scans
- [ ] Implement query result caching for dashboard summary cards (60-second TTL)

### API Response Optimization
- [ ] Ensure all list endpoints return paginated results (max 20 per page)
- [ ] Use API Resources (Laravel) to control JSON response shape and eliminate over-fetching
- [ ] Add `select()` to Eloquent queries to fetch only needed columns
- [ ] Verify response times < 500ms using Laravel Telescope or manual timing

### Frontend Optimization
- [ ] Lazy-load route components with `React.lazy()` + `Suspense`
- [ ] Memoize expensive computations with `useMemo()` — especially dashboard stats
- [ ] Debounce search/filter inputs (300ms delay)
- [ ] Use skeleton screens instead of spinners for perceived performance
- [ ] Verify Vite bundle size — split vendor chunk if > 500KB

---

## 4.3 Security Hardening

### Backend
- [ ] Verify all routes require `auth:sanctum` middleware (except login)
- [ ] Verify all role-restricted routes have `role` middleware
- [ ] Audit all FormRequest classes:
  - All user inputs validated with strict rules
  - No mass-assignment vulnerabilities (use `$fillable` on models)
  - `authorize()` method checks ownership/role
- [ ] Verify CSRF protection is active on all state-changing endpoints
- [ ] Rate limit login to 5 attempts per minute per IP
- [ ] Rate limit API endpoints to 60 requests per minute per user
- [ ] Ensure passwords are hashed with bcrypt (verify `config/hashing.php`)
- [ ] No sensitive data in API responses (no password hashes, no internal IDs where unnecessary)
- [ ] Verify `.env` is in `.gitignore`

### Frontend
- [ ] No tokens stored in localStorage — rely on httpOnly cookies
- [ ] All user inputs sanitized before display (React's default JSX escaping)
- [ ] No `dangerouslySetInnerHTML` usage
- [ ] Route guards prevent navigation to unauthorized pages (UX layer only)

---

## 4.4 Code Quality Review

### File Size Compliance
- [ ] Verify all files are under 80-100 lines (per user rules)
- [ ] Files exceeding limit must be split:
  - Controllers: extract logic to Service classes
  - Components: extract sub-components
  - Hooks: split by concern (e.g., `useRequestList` vs `useRequestForm`)

### Architecture Compliance
- [ ] Controllers: only validate + delegate + return (no business logic)
- [ ] Services: contain all business logic, state transitions, notifications
- [ ] Repositories: contain all database queries
- [ ] Components: presentational only (no direct API calls)
- [ ] Hooks: state management + side effects
- [ ] Types: all in `*.types.ts` files, no inline types

### Code Standards (per CONVENTIONS.md)
- [ ] 4-space indentation
- [ ] Meaningful variable/function names
- [ ] DocBlocks on all Laravel Controller methods
- [ ] JSDoc on all exported functions/hooks
- [ ] No TODO/placeholder comments in production code
- [ ] No `console.log` statements in production code

---

## 4.5 Error Handling Review

### Backend
- [ ] All Service methods wrapped in try/catch with proper exception types
- [ ] Custom exception classes for domain errors:
  - `InvalidStatusTransitionException`
  - `InsufficientBudgetException`
  - `UnauthorizedAccessException`
- [ ] Global exception handler returns consistent JSON error format:
  ```json
  {
    "message": "Human-readable error message",
    "errors": { "field": ["Validation error"] }
  }
  ```
- [ ] Database transactions with proper rollback on failure
- [ ] Logging of all 500-level errors

### Frontend
- [ ] Axios interceptor handles 401 (redirect to login), 403 (show forbidden), 422 (show validation errors), 500 (show generic error)
- [ ] All API calls wrapped in try/catch in hooks
- [ ] User-friendly error messages displayed via toast/alert components
- [ ] Loading states on all async operations
- [ ] Empty states for lists with zero results

---

## 4.6 Usability Review

### UI/UX Checklist
- [ ] All forms have inline validation error messages
- [ ] All buttons have loading state during async operations
- [ ] Status badges are color-coded consistently across all views
- [ ] Tables have sorting, pagination, and optional search/filter
- [ ] Modals have proper focus management and close-on-escape
- [ ] Sidebar navigation highlights active route
- [ ] Breadcrumbs show current location
- [ ] Confirmation dialogs for destructive actions (reject, cancel)
- [ ] Success/error toast messages for all user actions
- [ ] Responsive layout works on 768px+ screens

---

## 4.7 Hypothetical Test Scenarios

### Scenario 1: Concurrent Approval Race Condition
- **Setup**: Two managers open the same request simultaneously
- **Action**: Both click "Approve" at the same time
- **Expected**: Only first approval succeeds; second receives "Request already processed" error
- **Validation**: Database status check inside transaction prevents double-processing

### Scenario 2: Budget Overallocation
- **Setup**: Department has $1,000 remaining budget; two requests each costing $800
- **Action**: Finance approves both in quick succession
- **Expected**: First approval succeeds ($200 remaining); second fails with "Insufficient budget"
- **Validation**: Budget deduction inside transaction with row locking

### Scenario 3: Invalid State Transition
- **Setup**: A request in DRAFT status
- **Action**: Manager tries to approve it (skipping SUBMITTED step)
- **Expected**: 422 error "Request must be in SUBMITTED status"
- **Validation**: Status check in Service layer before transition

### Scenario 4: Unauthorized Access
- **Setup**: A Requester user
- **Action**: Attempts to access `/api/approvals/manager/pending`
- **Expected**: 403 Forbidden
- **Validation**: Role middleware blocks the request

---

## Reflection

### Trade-offs
1. **Complexity vs. Simplicity**: Adding Repository layer adds files but improves testability — worth it for enterprise app
2. **Inline notifications vs. Events**: Starting with inline for simplicity; will refactor to Events/Listeners if notification logic grows
3. **Caching**: Not implementing in v1 to reduce complexity; will add in Phase 4 execution if dashboard queries are slow

### Key Risk Areas
- Budget calculation accuracy — needs thorough testing with edge cases
- State machine integrity — critical path that must be protected by transactions
- File size discipline — easy to violate the 80-100 line rule during rapid development; requires conscious splits
