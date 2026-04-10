# Phase 5: Completion

## 5.1 Overview

This document defines the finalization plan: testing strategy, deployment configuration, user documentation, and post-deployment monitoring.

---

## 5.2 Testing Strategy

### Unit Tests (Backend — PHPUnit)

#### Authentication Tests
- [ ] `test_login_with_valid_credentials` → returns user + 200
- [ ] `test_login_with_invalid_credentials` → returns 401
- [ ] `test_login_rate_limiting` → returns 429 after 5 attempts
- [ ] `test_logout_revokes_token` → subsequent requests fail with 401
- [ ] `test_get_current_user` → returns authenticated user data

#### Request Module Tests
- [ ] `test_requester_can_create_draft_request` → status = draft
- [ ] `test_requester_can_submit_draft` → status changes to submitted
- [ ] `test_requester_cannot_submit_non_draft` → returns 422
- [ ] `test_requester_can_only_see_own_requests` → filtered by requester_id
- [ ] `test_requester_can_cancel_submitted_request` → status = cancelled
- [ ] `test_validation_rejects_incomplete_request` → returns 422 with errors

#### Approval Module Tests
- [ ] `test_manager_can_approve_submitted_request` → status = manager_approved
- [ ] `test_manager_cannot_approve_non_submitted` → returns 422
- [ ] `test_manager_reject_requires_reason` → returns 422 if empty
- [ ] `test_finance_can_approve_manager_approved` → status = finance_approved, budget deducted
- [ ] `test_finance_reject_insufficient_budget` → returns 422
- [ ] `test_approval_creates_audit_log` → audit_logs table has entry
- [ ] `test_approval_creates_notification` → notifications table has entry

#### Procurement Module Tests
- [ ] `test_procurement_creates_po` → PO record created, status = po_created
- [ ] `test_po_number_auto_increments` → sequential numbering
- [ ] `test_po_status_valid_transitions` → only forward transitions allowed
- [ ] `test_complete_request_after_delivery` → status = completed

#### RBAC Tests
- [ ] `test_requester_cannot_access_manager_routes` → 403
- [ ] `test_manager_cannot_access_finance_routes` → 403
- [ ] `test_finance_cannot_access_procurement_routes` → 403
- [ ] `test_unauthenticated_user_gets_401` → 401

### Integration Tests (Backend — PHPUnit)
- [ ] `test_full_request_lifecycle` → DRAFT → SUBMITTED → MANAGER_APPROVED → FINANCE_APPROVED → PO_CREATED → ORDERED → DELIVERED → COMPLETED
- [ ] `test_rejection_lifecycle` → DRAFT → SUBMITTED → MANAGER_REJECTED (verify notifications sent to requester)
- [ ] `test_budget_deduction_on_approval` → budget.used_budget increases correctly
- [ ] `test_concurrent_approval_safety` → only first approval succeeds

### Frontend Tests (Vitest + React Testing Library)
- [ ] Auth: login form validation, redirect on success/failure
- [ ] Request form: field validation, draft save, submit flow
- [ ] Dashboard: renders correct dashboard for each role
- [ ] Tables: pagination, sorting, empty states
- [ ] Modals: approve/reject forms, validation

### Coverage Target
- **Backend**: ≥80% line coverage (phpunit --coverage)
- **Frontend**: ≥70% for hooks and services (vitest --coverage)

---

## 5.3 Database Seeder Plan

### Users (for demo/testing)
| Name | Email | Password | Role | Department |
|---|---|---|---|---|
| Budi Santoso | budi@company.com | password | requester | Engineering |
| Siti Rahayu | siti@company.com | password | requester | Marketing |
| Ahmad Fauzi | ahmad@company.com | password | manager | Engineering |
| Dewi Lestari | dewi@company.com | password | manager | Marketing |
| Rizky Pratama | rizky@company.com | password | finance | Finance |
| Mega Purnama | mega@company.com | password | procurement | Procurement |

### Budget Allocations
| Department | Fiscal Year | Total Budget |
|---|---|---|
| Engineering | 2026 | 500,000,000 IDR |
| Marketing | 2026 | 300,000,000 IDR |
| Finance | 2026 | 200,000,000 IDR |
| Procurement | 2026 | 150,000,000 IDR |

### Vendors
| Name | Contact | Rating |
|---|---|---|
| PT Laptop Indonesia | vendor1@mail.com | 4.5 |
| CV Digital Nusantara | vendor2@mail.com | 4.2 |
| Toko Komputer Jaya | vendor3@mail.com | 3.8 |

### Sample Requests (various statuses for demo)
- 3 DRAFT requests
- 2 SUBMITTED requests
- 2 MANAGER_APPROVED requests
- 1 FINANCE_APPROVED request
- 1 PO_CREATED request
- 1 COMPLETED request (full history)

---

## 5.4 Environment Configuration

### Backend `.env`
```env
APP_NAME=PengadaanLaptop
APP_ENV=local
APP_KEY=<generated>
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=pengadaan_laptop
DB_USERNAME=root
DB_PASSWORD=

SANCTUM_STATEFUL_DOMAINS=localhost:5173
SESSION_DOMAIN=localhost
SESSION_DRIVER=database

CORS_ALLOWED_ORIGINS=http://localhost:5173
```

### Frontend `.env`
```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_APP_NAME=PengadaanLaptop
```

### CORS Configuration (Laravel)
```php
// config/cors.php
'paths' => ['api/*', 'sanctum/csrf-cookie'],
'allowed_origins' => [env('CORS_ALLOWED_ORIGINS', 'http://localhost:5173')],
'supports_credentials' => true,
```

---

## 5.5 Deployment Plan

### Development Environment
```
1. Clone repository
2. Backend setup:
   cd backend
   composer install
   cp .env.example .env
   php artisan key:generate
   php artisan migrate --seed
   php artisan serve

3. Frontend setup:
   cd frontend
   npm install
   cp .env.example .env
   npm run dev
```

### Production Checklist (future)
- [ ] Set `APP_ENV=production`, `APP_DEBUG=false`
- [ ] Run `php artisan config:cache`, `route:cache`, `view:cache`
- [ ] Run `npm run build` for frontend
- [ ] Configure HTTPS
- [ ] Set strong `APP_KEY`
- [ ] Set production database credentials
- [ ] Configure proper session domain
- [ ] Enable rate limiting
- [ ] Set up database backups

---

## 5.6 User Documentation

### Quick Start Guide (to be created)
1. How to log in
2. How to submit a laptop request (Requester)
3. How to approve/reject requests (Manager)
4. How to verify budget (Finance)
5. How to create POs and track deliveries (Procurement)
6. How to view notifications
7. How to view request audit trail

### Role-specific guides will include screenshots and step-by-step instructions.

---

## 5.7 Post-Deployment Monitoring

### Metrics to Track
- API response times (alert if > 2s)
- Error rate (alert if > 1% of requests fail with 500)
- Database query performance (slow query log)
- Disk usage for audit_logs table growth
- Active user sessions

### Monitoring Tools (recommended)
- **Laravel Telescope** for development debugging
- **Laravel Log** + **Monolog** for production error tracking
- **MySQL slow query log** enabled for queries > 1s

---

## Reflection

### Development Process
- SPARC framework provided clear phase-by-phase guidance
- Documentation-first approach (writing specs before code) caught design issues early
- Pseudocode phase revealed the need for budget estimation logic before implementation
- Architecture phase defined clear boundaries between layers

### Lessons for Future Projects
1. Fill SPARC variables at the start — prevents scope ambiguity
2. State machine documentation is critical for approval workflows
3. Role-based systems need comprehensive RBAC testing from day one
4. Database indexes should be designed during architecture, not bolted on later

### Confirmation of Goals Met
- [x] All 8 functional requirements documented and architected
- [x] State machine fully defined with transition rules
- [x] 4 role-specific dashboards planned
- [x] Security requirements addressed at every layer
- [x] Testing strategy covers unit, integration, and frontend
- [x] Deployment plan is clear and reproducible
