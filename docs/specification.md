# Phase 1: Specification

## 1.1 Project Overview

**PengadaanLaptop** is an enterprise-grade web application that automates the laptop procurement lifecycle. It replaces manual email/paper-based procurement with a structured, auditable, role-based workflow.

### Problem Statement
Enterprise laptop procurement currently involves:
- Unstructured email requests with missing information
- Manual approval routing that causes delays
- No visibility into request status for employees
- No budget tracking integration for finance
- No vendor comparison for procurement teams
- No audit trail for compliance

### Solution
A web-based system with:
- Structured request forms with validation
- Automated multi-level approval routing (Manager → Finance)
- Real-time status tracking for all stakeholders
- Budget verification before procurement
- Vendor management and PO generation
- Complete audit trail of every action

---

## 1.2 Target Audience

| Role | Description | Primary Actions |
|---|---|---|
| **Requester** | Any employee needing a laptop | Submit requests, track status, view history |
| **Manager** | Department head | Review team requests, approve/reject, view department stats |
| **Finance** | Budget controller | Verify budget availability, approve/reject, track spending |
| **Procurement** | Purchasing officer | Select vendors, create POs, track deliveries, manage vendors |

---

## 1.3 Functional Requirements

### FR-01: Authentication & Authorization
- Login with email + password
- Laravel Sanctum token-based SPA authentication
- Role-based access control (RBAC) with 4 roles
- Route guards on both backend (middleware) and frontend (route protection)
- Users are pre-registered by admin (no self-registration)
- Session management with auto-logout after inactivity

### FR-02: Laptop Request Submission
- Structured form with fields:
  - **Laptop Brand** (dropdown: Lenovo, HP, Dell, Asus, Apple)
  - **Model/Series** (text input)
  - **Processor** (dropdown: i5, i7, i9, Ryzen 5, Ryzen 7, M-series)
  - **RAM** (dropdown: 8GB, 16GB, 32GB, 64GB)
  - **Storage** (dropdown: 256GB SSD, 512GB SSD, 1TB SSD)
  - **Purpose/Justification** (textarea, required, min 20 chars)
  - **Urgency Level** (dropdown: Low, Medium, High, Critical)
  - **Additional Notes** (textarea, optional)
- Auto-save as DRAFT before submission
- Edit capability while in DRAFT status
- Validation: all required fields must be filled before submission

### FR-03: Manager Approval Workflow
- Queue of pending requests from direct reports
- View full request details
- Approve with optional comments
- Reject with required rejection reason
- Bulk approve/reject capability
- View history of past decisions

### FR-04: Finance Budget Verification
- Queue of manager-approved requests
- View request details + estimated cost
- Check against department budget allocation
- Assign cost center
- Approve with budget allocation confirmation
- Reject with required reason (e.g., "budget exceeded")
- View department budget utilization dashboard

### FR-05: Procurement & Vendor Management
- Queue of finance-approved requests
- Vendor database (CRUD):
  - Vendor name, contact info, product catalog
  - Performance rating (1-5)
  - Delivery SLA
- Select vendor for each request
- Generate Purchase Order (PO) with auto-incrementing PO number
- Track PO status (Created → Ordered → Shipped → Delivered)
- Mark request as COMPLETED upon delivery confirmation

### FR-06: Audit Trail
- Log every state transition with:
  - Timestamp
  - Actor (user who performed the action)
  - Previous status → New status
  - Comments/reason (if any)
- Immutable — no deletion of audit records
- Viewable by all roles for their relevant requests
- Filterable by date range, actor, action type

### FR-07: Role-Specific Dashboards

#### Requester Dashboard
- Summary cards: Total Requests, Pending, Approved, Rejected
- Recent requests list with status badges
- Quick action: "New Request" button
- Request detail view with timeline

#### Manager Dashboard
- Summary cards: Pending Reviews, Approved This Month, Rejected This Month
- Pending approval queue (sortable by urgency, date)
- Department request overview
- Quick approve/reject actions

#### Finance Dashboard
- Summary cards: Pending Budget Checks, Budget Utilized (%), Approved This Month
- Budget utilization chart per department
- Pending approval queue
- Cost center assignment interface

#### Procurement Dashboard
- Summary cards: Pending POs, Active Orders, Delivered This Month
- Vendor performance table
- PO tracking board (kanban-style or table)
- Vendor management interface

### FR-08: Notification System
- In-app notifications (bell icon with unread count)
- Notification events:
  - Request submitted → notify Manager
  - Manager approved → notify Finance
  - Manager rejected → notify Requester
  - Finance approved → notify Procurement
  - Finance rejected → notify Requester + Manager
  - PO created → notify Requester
  - Order delivered → notify Requester
- Mark as read / mark all as read
- Notification history page

---

## 1.4 Non-Functional Requirements

### NFR-01: Security
- CSRF protection on all forms (Laravel built-in)
- XSS prevention via output escaping
- SQL injection prevention via Eloquent ORM parameterized queries
- Input sanitization on all user inputs (FormRequest validators)
- Password hashing with bcrypt
- Rate limiting on login endpoint (5 attempts / minute)
- No sensitive data in frontend localStorage (tokens in httpOnly cookies)

### NFR-02: Performance
- Page load time < 2 seconds
- API response time < 500ms for standard CRUD operations
- Dashboard aggregation queries optimized with database indexes
- Pagination on all list views (20 items per page)
- Lazy loading for non-critical components

### NFR-03: Scalability
- Stateless API design (horizontal scaling ready)
- Database indexes on frequently queried columns:
  - `requests.status`, `requests.requester_id`, `requests.created_at`
  - `approvals.request_id`, `approvals.approver_id`
  - `audit_logs.request_id`, `audit_logs.created_at`
- Eager loading to prevent N+1 queries

### NFR-04: Usability
- Clean corporate/enterprise UI aesthetic
- Responsive design (desktop-first, tablet-compatible)
- Consistent navigation across all role dashboards
- Clear status indicators with color-coded badges
- Form validation with inline error messages
- Loading states and skeleton screens

### NFR-05: Reliability
- Database transactions for multi-step operations (approval + audit log)
- Graceful error handling with user-friendly messages
- Input validation on both frontend (UX) and backend (security)

---

## 1.5 State Machine

The procurement request follows this state machine:

```
                    ┌─────────────────────────────────────────────┐
                    │                                             │
  ┌───────┐    ┌────────────┐    ┌──────────────────┐    ┌─────────────────┐
  │ DRAFT │───▶│ SUBMITTED  │───▶│ MANAGER_APPROVED │───▶│ FINANCE_APPROVED│
  └───────┘    └────────────┘    └──────────────────┘    └─────────────────┘
                    │                     │                       │
                    │              ┌──────────────────┐    ┌─────────────────┐
                    │              │ MANAGER_REJECTED │    │ FINANCE_REJECTED│
                    │              └──────────────────┘    └─────────────────┘
                    │
                    │         ┌─────────────────┐
                    │         │                 ▼
               ┌────────────┐  ┌──────────┐  ┌───────────┐  ┌───────────┐
               │ PO_CREATED │─▶│ ORDERED  │─▶│ DELIVERED │─▶│ COMPLETED │
               └────────────┘  └──────────┘  └───────────┘  └───────────┘
                    │
               ┌────────────┐
               │ CANCELLED  │
               └────────────┘
```

### State Transition Rules
| From | To | Actor | Condition |
|---|---|---|---|
| DRAFT | SUBMITTED | Requester | All required fields filled |
| SUBMITTED | MANAGER_APPROVED | Manager | Manager reviews and approves |
| SUBMITTED | MANAGER_REJECTED | Manager | Manager reviews and rejects (reason required) |
| MANAGER_APPROVED | FINANCE_APPROVED | Finance | Budget available, cost center assigned |
| MANAGER_APPROVED | FINANCE_REJECTED | Finance | Budget insufficient or policy violation |
| FINANCE_APPROVED | PO_CREATED | Procurement | Vendor selected, PO generated |
| PO_CREATED | ORDERED | Procurement | PO sent to vendor |
| ORDERED | DELIVERED | Procurement | Delivery confirmed |
| DELIVERED | COMPLETED | Procurement | Asset registered and handed to requester |
| Any (pre-PO) | CANCELLED | Requester/Admin | Request no longer needed |

---

## 1.6 User Flows

### Flow 1: Requester Submits a Laptop Request
1. Requester logs in → lands on Requester Dashboard
2. Clicks "New Request" button
3. Fills out laptop specification form
4. Optionally saves as DRAFT
5. Clicks "Submit" → status changes to SUBMITTED
6. Receives confirmation message
7. Can track status on dashboard

### Flow 2: Manager Reviews and Approves
1. Manager logs in → lands on Manager Dashboard
2. Sees pending request count in summary card
3. Clicks on pending request → views full details
4. Reviews specs and justification
5. Clicks "Approve" (with optional comment) or "Reject" (with required reason)
6. Request moves to next state
7. Notification sent to relevant parties

### Flow 3: Finance Verifies Budget
1. Finance logs in → lands on Finance Dashboard
2. Sees manager-approved requests in queue
3. Clicks on request → views details + estimated cost
4. Checks department budget availability
5. Assigns cost center
6. Clicks "Approve" or "Reject"
7. Notification sent to relevant parties

### Flow 4: Procurement Creates PO
1. Procurement logs in → lands on Procurement Dashboard
2. Sees finance-approved requests in queue
3. Clicks on request → selects vendor from database
4. System generates PO with auto-incrementing number
5. Updates PO status: Created → Ordered → Delivered
6. Marks request as COMPLETED upon delivery

---

## 1.7 UI/UX Guidelines

### Design Principles
- **Corporate & Professional**: Clean lines, ample whitespace, structured layouts
- **Light Mode**: White/light gray backgrounds, dark text, subtle borders
- **Typography**: Inter font family (Google Fonts) — clean, highly legible
- **Color Palette**:
  - Primary: `#1E40AF` (corporate blue)
  - Success: `#059669` (green)
  - Warning: `#D97706` (amber)
  - Danger: `#DC2626` (red)
  - Neutral: `#F3F4F6` (light gray background), `#1F2937` (dark text)
- **Status Badge Colors**:
  - DRAFT: gray
  - SUBMITTED: blue
  - MANAGER_APPROVED / FINANCE_APPROVED: green
  - MANAGER_REJECTED / FINANCE_REJECTED: red
  - PO_CREATED / ORDERED: amber
  - DELIVERED / COMPLETED: teal
  - CANCELLED: dark gray

### Layout Structure
- **Sidebar navigation** (collapsible) with role-specific menu items
- **Top bar** with user info, notification bell, logout
- **Main content area** with breadcrumbs
- **Card-based dashboard** with summary statistics
- **Data tables** with sorting, pagination, and search
- **Modal dialogs** for approve/reject actions

### Responsive Behavior
- Desktop-first design (1280px+ primary target)
- Tablet-compatible (768px+)
- Sidebar collapses to hamburger menu on smaller screens

---

## 1.8 File Structure Proposal

```
PengadaanLaptop2/
├── docs/                              # SPARC documentation
│   ├── specification.md               # This file
│   ├── pseudocode.md
│   ├── architecture.md
│   ├── refinement.md
│   └── completion.md
├── backend/                           # Laravel 11
│   ├── app/
│   │   ├── Enums/                     # Status, Role, Urgency enums
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   │   ├── AuthController.php
│   │   │   │   ├── RequestController.php
│   │   │   │   ├── ApprovalController.php
│   │   │   │   ├── ProcurementController.php
│   │   │   │   ├── VendorController.php
│   │   │   │   ├── DashboardController.php
│   │   │   │   └── NotificationController.php
│   │   │   ├── Requests/             # FormRequest validators
│   │   │   └── Middleware/
│   │   │       └── RoleMiddleware.php
│   │   ├── Models/
│   │   ├── Services/                  # Business logic
│   │   └── Repositories/             # DB queries
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   ├── routes/api.php
│   └── .env
├── frontend/                          # React + Vite + TypeScript
│   ├── src/
│   │   ├── types/                     # *.types.ts files
│   │   ├── hooks/                     # Custom React hooks
│   │   ├── services/                  # API client layer
│   │   ├── components/                # Reusable presentational
│   │   ├── features/                  # Feature orchestrators
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── request/
│   │   │   ├── approval/
│   │   │   ├── procurement/
│   │   │   └── notification/
│   │   ├── router/
│   │   └── styles/                    # Vanilla CSS
│   └── vite.config.ts
├── SPARC.md                           # Master SPARC reference
├── X2-CONVENTIONS.md                  # Coding conventions
└── X-Aider-Guidance.md                # Aider reference (archived)
```

---

## 1.9 Assumptions

1. Single-tenant enterprise application (one company)
2. Users are pre-registered by an admin — no self-registration
3. MySQL 8 is the database engine
4. English UI language
5. No email notification in v1 (in-app only) — email can be added later
6. Budget data is managed within the system (no ERP integration)
7. Vendor catalog is manually maintained by Procurement role
8. No file attachments in v1 (e.g., quotes, invoices) — can be added later
9. Single approval per level (one Manager, one Finance) — no parallel approvals
10. Admin role for user management is out of scope for v1 (use database seeder)

---

## Reflection

### Justification of Requirements
- **RBAC with 4 roles** directly maps to the real enterprise procurement workflow, ensuring separation of duties
- **State machine** provides a clear, auditable progression that prevents unauthorized status changes
- **Audit trail** is essential for enterprise compliance and accountability
- **Role-specific dashboards** reduce cognitive load — each user sees only what's relevant to their job

### Potential Challenges
1. **State machine complexity** — Mitigated by using an Enum-based status with explicit transition rules in the Service layer
2. **Budget tracking accuracy** — Mitigated by using database transactions when allocating budget
3. **Notification reliability** — Mitigated by using database-backed notifications (not real-time websockets in v1)
4. **Multi-step approval delays** — Mitigated by urgency levels and dashboard highlighting of overdue requests

### Out of Scope (v2 Candidates)
- Email notifications
- File attachments (quotes, invoices)
- Admin panel for user management
- ERP/SAP integration
- Multi-currency support
- Mobile app
