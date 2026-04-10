# Phase 3: Architecture

## 3.1 Architectural Style

**Chosen: Layered MVC + Service/Repository Pattern**

### Justification
- **MVC** is Laravel's native pattern — no fighting the framework
- **Service layer** decouples business logic from controllers (controllers stay thin, <80 lines)
- **Repository layer** abstracts database queries (swappable, testable)
- **React SPA** communicates via REST API — clean separation of concerns

### Why NOT Microservices
- Single-team project, single deployment target
- Microservices add operational complexity (Docker, service discovery, message queues) that's overkill for this scope
- Monolith with clean layering is the right fit for enterprise internal tools

---

## 3.2 System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│                   React 19 + TypeScript                      │
│                      (Vite Dev Server)                       │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │ Auth     │  │ Request  │  │ Approval │  │Procurement│    │
│  │ Feature  │  │ Feature  │  │ Feature  │  │ Feature   │    │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘    │
│       │              │              │              │          │
│  ┌────▼──────────────▼──────────────▼──────────────▼─────┐   │
│  │                API Service Layer (Axios)               │   │
│  └────────────────────────┬──────────────────────────────┘   │
└───────────────────────────┼──────────────────────────────────┘
                            │ HTTP (JSON)
                            │ Sanctum Cookie Auth
┌───────────────────────────┼──────────────────────────────────┐
│                        BACKEND                                │
│                      Laravel 11                               │
│                                                               │
│  ┌────────────────────────▼──────────────────────────────┐    │
│  │              Routes (api.php)                          │    │
│  │         Middleware: auth:sanctum, role:xxx             │    │
│  └────────────────────────┬──────────────────────────────┘    │
│                           │                                    │
│  ┌────────────────────────▼──────────────────────────────┐    │
│  │              Controllers (thin, <80 lines)             │    │
│  │    Validate input → delegate to Service → return JSON  │    │
│  └────────────────────────┬──────────────────────────────┘    │
│                           │                                    │
│  ┌────────────────────────▼──────────────────────────────┐    │
│  │              FormRequest Validators                    │    │
│  │         Server-side validation rules                   │    │
│  └───────────────────────────────────────────────────────┘    │
│                           │                                    │
│  ┌────────────────────────▼──────────────────────────────┐    │
│  │              Services (business logic)                  │    │
│  │    State machine transitions, notifications, auditing   │    │
│  └────────────────────────┬──────────────────────────────┘    │
│                           │                                    │
│  ┌────────────────────────▼──────────────────────────────┐    │
│  │              Repositories (database access)             │    │
│  │         Eloquent queries, eager loading, scopes         │    │
│  └────────────────────────┬──────────────────────────────┘    │
│                           │                                    │
│  ┌────────────────────────▼──────────────────────────────┐    │
│  │              Models + Enums                             │    │
│  │         Eloquent models, PHP Enums, relationships       │    │
│  └────────────────────────┬──────────────────────────────┘    │
└───────────────────────────┼──────────────────────────────────┘
                            │
               ┌────────────▼────────────┐
               │        MySQL 8          │
               │                         │
               │  users                  │
               │  procurement_requests   │
               │  approvals              │
               │  budget_allocations     │
               │  vendors                │
               │  purchase_orders        │
               │  audit_logs             │
               │  notifications          │
               └─────────────────────────┘
```

---

## 3.3 Technology Stack

| Layer | Technology | Version | Rationale |
|---|---|---|---|
| **Backend Framework** | Laravel | 11.x | Mature PHP framework, built-in auth (Sanctum), migrations, validation, ORM |
| **Frontend Framework** | React | 19.x | Component-based UI, strong TypeScript support, large ecosystem |
| **Build Tool** | Vite | 6.x | Fast HMR, native TS support, superior DX vs Webpack |
| **Language (FE)** | TypeScript | 5.x | Type safety, better refactoring, catches errors at compile time |
| **State Management** | Zustand | 5.x | Minimal boilerplate, no context nesting, performant selectors |
| **HTTP Client** | Axios | 1.x | Interceptors for auth tokens, error handling, request/response transforms |
| **CSS** | Vanilla CSS | — | Full control, no utility-class overhead, CSS custom properties for theming |
| **Database** | MySQL | 8.x | Enterprise standard, ACID transactions, good indexing support |
| **Auth** | Laravel Sanctum | 4.x | SPA cookie-based auth, CSRF protection, zero JWT complexity |
| **Routing (FE)** | React Router | 7.x | Standard React SPA routing, layout nesting, route guards |

---

## 3.4 Data Models (Database Schema)

### 3.4.1 `users`
```sql
CREATE TABLE users (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(255) NOT NULL,
    email           VARCHAR(255) NOT NULL UNIQUE,
    password        VARCHAR(255) NOT NULL,
    role            ENUM('requester','manager','finance','procurement') NOT NULL DEFAULT 'requester',
    department      VARCHAR(100) NOT NULL,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    remember_token  VARCHAR(100) NULL,
    created_at      TIMESTAMP NULL,
    updated_at      TIMESTAMP NULL,

    INDEX idx_users_role (role),
    INDEX idx_users_department (department)
);
```

### 3.4.2 `procurement_requests`
```sql
CREATE TABLE procurement_requests (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    requester_id    BIGINT UNSIGNED NOT NULL,
    laptop_brand    VARCHAR(50) NOT NULL,
    laptop_model    VARCHAR(100) NOT NULL,
    processor       VARCHAR(50) NOT NULL,
    ram_gb          SMALLINT UNSIGNED NOT NULL,
    storage_gb      SMALLINT UNSIGNED NOT NULL,
    purpose         TEXT NOT NULL,
    urgency         ENUM('low','medium','high','critical') NOT NULL DEFAULT 'medium',
    notes           TEXT NULL,
    status          ENUM('draft','submitted','manager_approved','manager_rejected',
                         'finance_approved','finance_rejected','po_created',
                         'ordered','delivered','completed','cancelled')
                    NOT NULL DEFAULT 'draft',
    cost_center     VARCHAR(50) NULL,
    estimated_cost  DECIMAL(12,2) NULL,
    submitted_at    TIMESTAMP NULL,
    completed_at    TIMESTAMP NULL,
    created_at      TIMESTAMP NULL,
    updated_at      TIMESTAMP NULL,

    FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_requests_status (status),
    INDEX idx_requests_requester (requester_id),
    INDEX idx_requests_urgency (urgency),
    INDEX idx_requests_created (created_at)
);
```

### 3.4.3 `approvals`
```sql
CREATE TABLE approvals (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    request_id      BIGINT UNSIGNED NOT NULL,
    approver_id     BIGINT UNSIGNED NOT NULL,
    role            ENUM('manager','finance') NOT NULL,
    decision        ENUM('approved','rejected') NOT NULL,
    comments        TEXT NULL,
    decided_at      TIMESTAMP NOT NULL,
    created_at      TIMESTAMP NULL,
    updated_at      TIMESTAMP NULL,

    FOREIGN KEY (request_id) REFERENCES procurement_requests(id) ON DELETE CASCADE,
    FOREIGN KEY (approver_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_approvals_request (request_id),
    INDEX idx_approvals_approver (approver_id)
);
```

### 3.4.4 `budget_allocations`
```sql
CREATE TABLE budget_allocations (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    department      VARCHAR(100) NOT NULL,
    fiscal_year     YEAR NOT NULL,
    total_budget    DECIMAL(15,2) NOT NULL,
    used_budget     DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    created_at      TIMESTAMP NULL,
    updated_at      TIMESTAMP NULL,

    UNIQUE INDEX idx_budget_dept_year (department, fiscal_year)
);
```

### 3.4.5 `vendors`
```sql
CREATE TABLE vendors (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(255) NOT NULL,
    contact_person  VARCHAR(255) NULL,
    email           VARCHAR(255) NULL,
    phone           VARCHAR(50) NULL,
    address         TEXT NULL,
    rating          DECIMAL(2,1) NOT NULL DEFAULT 0.0,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP NULL,
    updated_at      TIMESTAMP NULL
);
```

### 3.4.6 `purchase_orders`
```sql
CREATE TABLE purchase_orders (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    request_id      BIGINT UNSIGNED NOT NULL,
    vendor_id       BIGINT UNSIGNED NOT NULL,
    po_number       VARCHAR(20) NOT NULL UNIQUE,
    total_cost      DECIMAL(12,2) NOT NULL,
    status          ENUM('created','ordered','shipped','delivered') NOT NULL DEFAULT 'created',
    created_by      BIGINT UNSIGNED NOT NULL,
    created_at      TIMESTAMP NULL,
    updated_at      TIMESTAMP NULL,

    FOREIGN KEY (request_id) REFERENCES procurement_requests(id) ON DELETE RESTRICT,
    FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE RESTRICT,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_po_request (request_id),
    INDEX idx_po_status (status)
);
```

### 3.4.7 `audit_logs`
```sql
CREATE TABLE audit_logs (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    request_id      BIGINT UNSIGNED NOT NULL,
    actor_id        BIGINT UNSIGNED NOT NULL,
    action          VARCHAR(100) NOT NULL,
    old_status      VARCHAR(50) NULL,
    new_status      VARCHAR(50) NOT NULL,
    comments        TEXT NULL,
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (request_id) REFERENCES procurement_requests(id) ON DELETE CASCADE,
    FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_audit_request (request_id),
    INDEX idx_audit_created (created_at)
);
```

### 3.4.8 `notifications`
```sql
CREATE TABLE notifications (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT UNSIGNED NOT NULL,
    request_id      BIGINT UNSIGNED NULL,
    message         VARCHAR(500) NOT NULL,
    read_at         TIMESTAMP NULL,
    created_at      TIMESTAMP NULL,
    updated_at      TIMESTAMP NULL,

    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (request_id) REFERENCES procurement_requests(id) ON DELETE SET NULL,
    INDEX idx_notif_user (user_id),
    INDEX idx_notif_unread (user_id, read_at)
);
```

### Entity Relationship Diagram
```
users 1──────────M procurement_requests
  │                     │
  │                     │ 1
  │                     │
  │                     M
  │                 approvals
  │                     │
  │   1                 │
  └──────────── (approver_id)
  │
  │ 1
  └──────────M notifications
  │
  │ 1
  └──────────M audit_logs

procurement_requests 1──────M purchase_orders
                                    │
                          vendors 1─┘

budget_allocations (standalone, linked by department name)
```

---

## 3.5 API Contracts

### Authentication
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| POST | `/api/login` | No | — | Login, returns user + sets cookie |
| POST | `/api/logout` | Yes | Any | Logout, revokes token |
| GET | `/api/user` | Yes | Any | Get current user profile |

### Requests (Requester)
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/api/requests` | Yes | Requester | List my requests (paginated) |
| POST | `/api/requests` | Yes | Requester | Create new request (DRAFT) |
| GET | `/api/requests/{id}` | Yes | Requester | View request details |
| PUT | `/api/requests/{id}` | Yes | Requester | Update DRAFT request |
| POST | `/api/requests/{id}/submit` | Yes | Requester | Submit DRAFT → SUBMITTED |
| POST | `/api/requests/{id}/cancel` | Yes | Requester | Cancel request |

### Approvals (Manager)
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/api/approvals/manager/pending` | Yes | Manager | List pending requests |
| POST | `/api/approvals/manager/{id}/approve` | Yes | Manager | Approve request |
| POST | `/api/approvals/manager/{id}/reject` | Yes | Manager | Reject request |
| GET | `/api/approvals/manager/history` | Yes | Manager | Past decisions |

### Approvals (Finance)
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/api/approvals/finance/pending` | Yes | Finance | List manager-approved requests |
| POST | `/api/approvals/finance/{id}/approve` | Yes | Finance | Approve with budget allocation |
| POST | `/api/approvals/finance/{id}/reject` | Yes | Finance | Reject request |
| GET | `/api/approvals/finance/history` | Yes | Finance | Past decisions |

### Procurement
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/api/procurement/pending` | Yes | Procurement | Finance-approved requests |
| POST | `/api/procurement/{id}/create-po` | Yes | Procurement | Create PO |
| PUT | `/api/procurement/po/{id}/status` | Yes | Procurement | Update PO status |
| GET | `/api/procurement/po` | Yes | Procurement | List all POs |
| POST | `/api/procurement/{id}/complete` | Yes | Procurement | Mark as completed |

### Vendors
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/api/vendors` | Yes | Procurement | List vendors |
| POST | `/api/vendors` | Yes | Procurement | Create vendor |
| GET | `/api/vendors/{id}` | Yes | Procurement | View vendor |
| PUT | `/api/vendors/{id}` | Yes | Procurement | Update vendor |
| DELETE | `/api/vendors/{id}` | Yes | Procurement | Soft-delete vendor |

### Dashboard
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/api/dashboard` | Yes | Any | Role-specific dashboard data |

### Notifications
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/api/notifications` | Yes | Any | List notifications (paginated) |
| GET | `/api/notifications/unread-count` | Yes | Any | Get unread count |
| POST | `/api/notifications/{id}/read` | Yes | Any | Mark as read |
| POST | `/api/notifications/read-all` | Yes | Any | Mark all as read |

### Audit Trail
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/api/requests/{id}/audit-trail` | Yes | Any | Get request audit trail |

---

## 3.6 Frontend Architecture

### Component Hierarchy
```
App
├── AuthLayout
│   └── LoginPage
└── DashboardLayout (authenticated)
    ├── Sidebar
    ├── TopBar (user info + notifications)
    └── MainContent
        ├── RequesterDashboard/
        │   ├── SummaryCards.tsx
        │   ├── RecentRequestsTable.tsx
        │   └── RequesterDashboard.tsx (orchestrator)
        ├── ManagerDashboard/
        │   ├── SummaryCards.tsx
        │   ├── PendingQueueTable.tsx
        │   ├── ApprovalModal.tsx
        │   └── ManagerDashboard.tsx (orchestrator)
        ├── FinanceDashboard/
        │   ├── SummaryCards.tsx
        │   ├── BudgetChart.tsx
        │   ├── PendingQueueTable.tsx
        │   ├── BudgetApprovalModal.tsx
        │   └── FinanceDashboard.tsx (orchestrator)
        ├── ProcurementDashboard/
        │   ├── SummaryCards.tsx
        │   ├── PendingPOTable.tsx
        │   ├── VendorSelectModal.tsx
        │   ├── POTracker.tsx
        │   └── ProcurementDashboard.tsx (orchestrator)
        ├── RequestForm/
        │   ├── LaptopSpecsForm.tsx
        │   └── RequestForm.tsx (orchestrator)
        ├── RequestDetail/
        │   ├── RequestInfo.tsx
        │   ├── AuditTimeline.tsx
        │   └── RequestDetail.tsx (orchestrator)
        └── NotificationPage/
```

### State Management (Zustand Stores)
```
stores/
├── auth.store.ts       → user, token, login(), logout()
├── request.store.ts    → requests[], createRequest(), submitRequest()
├── approval.store.ts   → pendingQueue[], approve(), reject()
├── dashboard.store.ts  → dashboardData, fetchDashboard()
├── notification.store.ts → notifications[], unreadCount, markRead()
└── vendor.store.ts     → vendors[], CRUD operations
```

---

## 3.7 Security Architecture

### Authentication Flow
```
1. User submits login form (email + password)
2. POST /api/login → Laravel validates credentials
3. Laravel creates Sanctum token, sets httpOnly cookie
4. Frontend receives user data (no token in JS)
5. Subsequent requests include cookie automatically
6. CSRF token included via X-XSRF-TOKEN header
```

### Authorization Layers
```
Layer 1: Route Middleware (role:manager)     → blocks wrong roles at route level
Layer 2: FormRequest (authorize())           → blocks unauthorized at validation level
Layer 3: Service Layer (ownership checks)    → blocks access to other users' data
Layer 4: Frontend Route Guards               → prevents UI navigation (UX only, not security)
```

---

## Reflection

### Architectural Decisions
1. **Monolith over Microservices** — Right choice for a single-team enterprise internal tool. Eliminates network latency between services and deployment complexity.
2. **Repository Pattern** — Adds a thin layer but pays off in testability (mock repositories in unit tests) and query optimization flexibility.
3. **Sanctum over JWT** — Simpler setup, native Laravel support, httpOnly cookies are more secure than localStorage tokens.
4. **Zustand over Redux** — For this scale of app, Zustand's minimal API is preferred over Redux's boilerplate.

### Potential Bottlenecks
1. **Dashboard aggregation queries** — Mitigated with proper indexing and optional caching (Redis) in Phase 4.
2. **Concurrent approval conflicts** — Mitigated with database-level status checks inside transactions.
3. **Large audit trail tables** — Mitigated with compound indexes and pagination.

### Future-Proofing
- Service layer abstraction allows adding Laravel Events/Listeners without touching controllers
- Repository pattern allows swapping to Redis caching without touching services
- Frontend feature-based structure allows adding new roles/dashboards independently
