# Enterprise Laptop Procurement System: Project Documentation (B.1 - B.10)

## 1. Project Overview
The **Enterprise Laptop Procurement System** is a sophisticated, role-adaptive platform designed to automate and audit the lifecycle of hardware procurement within a corporate environment. Built with **Laravel 12** and **React 19**, it ensures a high-integrity workflow from the initial hardware request to the final purchase order completion.

---

## 2. Technology Stack
- **Backend**: Laravel 12.x (PHP 8.2+), Sanctum (Auth), MySQL 8.x
- **Frontend**: React 19, TypeScript 5, Vite 6, TailwindCSS
- **State Management**: Zustand (Auth & Notifications)
- **Testing**: PHPUnit 11 (Feature & Integration)
- **Architecture**: Layered MVC + Service Layer Pattern

---

## 3. Phase Logs: The Journey (B.1 - B.10)

### Phase B.1 - B.3: Specification & Planning
- **Goal**: Define functional requirements and the "SPARC" roadmap.
- **Outcome**: Established 4 key roles (Requester, Manager, Finance, Procurement) and an 11-stage status state machine.
- **Key Decision**: Used a dedicated `Service Layer` in the backend to keep controllers under the strict 80-line limit.

### Phase B.4: Architecture & Database Design
- **Goal**: Create a normalized MySQL schema for auditability.
- **Implementation**: Designed 8 core tables including `procurement_requests`, `approvals`, `budget_allocations`, and `audit_logs`.
- **Problem**: Large audit trail tables can slow down the system.
- **Solution**: Implemented composite indexing on JSON-heavy audit and notification tables.

### Phase B.5 - B.7: Core Backend Logic
- **Goal**: Implement business rules for Requests, Approvals, and POs.
- **Implementation**: 
    - **Budget Validation**: Automated deduction of department budgets upon Finance approval.
    - **Status Guarding**: Strict backend validation to prevent illegal status hops (e.g., jumping from Draft to PO Created).
- **Outcome**: A "thick" Service layer handling complex logic, keeping Controllers "thin" and focused on HTTP concerns.

### Phase B.8: Role-Adaptive Frontend
- **Goal**: Build 4 unique dashboards that "WOW" the user.
- **Implementation**: 
    - **Requester**: Focused on submission and tracking.
    - **Manager**: Focused on the approval queue.
    - **Finance**: Dynamic budget visualization and fiscal year management.
    - **Procurement**: Vendor management and PO lifecycle tracking.

### Phase B.9: Notifications & Real-Time Auditing
- **Goal**: Ensure transparency across all user actions.
- **Implementation**: 
    - **Notification System**: Global bell component with real-time-simulated polling.
    - **Timeline Component**: A vertical audit trail showing exactly *who* did *what* and *when*.

### Phase B.10: Hardening & Final Calibration
- **Goal**: Production readiness, robust error handling, and testing.
- **Final Refinements**:
    - **Custom Exceptions**: Replaced generic error codes with domain-specific exceptions (`InvalidStatusTransitionException`).
    - **API Resources**: Standardized JSON output across all endpoints using `RequestResource` and `AuditResource`.
    - **Security**: Configured Rate Limiting (60 req/min) to prevent API abuse.
    - **Backend Testing**: 12 feature tests covering the full happy path and critical edge cases.

---

## 4. The Request State Machine
The system operates on a rigorous state machine to ensure procurement integrity:
1.  `DRAFT`: Initial state.
2.  `SUBMITTED`: Visible to Managers.
3.  `MANAGER_APPROVED` / `MANAGER_REJECTED`.
4.  `FINANCE_APPROVED` / `FINANCE_REJECTED` (Budget verification step).
5.  `PO_CREATED`: Visible to Procurement for ordering.
6.  `ORDERED` -> `DELIVERED` -> `COMPLETED`.

---

## 5. Security & Error Handling

### 5.1 Custom Domain Exceptions
Errors are returned in a consistent JSON format:
```json
{
  "message": "This request cannot be cancelled in status: po_created"
}
```
### 5.2 Rate Limiting
- **Authentication**: 5 attempts per minute per IP.
- **Public API**: 60 requests per minute per authenticated user.

---

## 6. Final Verification Status

### Backend Tests (PHPUnit)
All 12 feature tests are passed and verified:
- `AuthTest`: PASS
- `RequestLifecycleTest`: PASS
- `RBACPermissionTest`: PASS
- **Total Assertions**: 28

### Frontend Build
- **Build Tool**: Vite
- **Status**: Checked and verified (dist size ~350KB).

---

## 7. Installation & Setup
1. **Backend**:
   ```bash
   composer install
   php artisan migrate:fresh --seed
   php artisan serve
   ```
2. **Frontend**:
   ```bash
   npm install
   npm run dev
   ```
3. **Credentials**:
   - Requester: `budi@company.com` / `password`
   - Manager: `ahmad@company.com` / `password`
   - Finance: `rizky@company.com` / `password`
   - Procurement: `mega@company.com` / `password`

---

**Documentation Metadata**
- **Author**: Antigravity
- **Methodology**: SPARC
- **Completion Date**: 2026-04-10
