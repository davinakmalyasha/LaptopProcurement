# SPARC Framework — PengadaanLaptop (Enterprise Laptop Procurement)

## Introduction

This document applies the **SPARC** framework to the **PengadaanLaptop** project. All placeholder variables have been filled with concrete project details to serve as the master reference for development.

The SPARC framework consists of 5 steps:

1. **Specification** → `docs/specification.md`
2. **Pseudocode** → `docs/pseudocode.md`
3. **Architecture** → `docs/architecture.md`
4. **Refinement** → `docs/refinement.md`
5. **Completion** → `docs/completion.md`

---

## Filled Variables

| Variable | Value |
|---|---|
| **Project_Name** | PengadaanLaptop — Enterprise Laptop Procurement System |
| **Project_Goal** | Automate the end-to-end laptop procurement lifecycle in an enterprise environment: from employee request submission through multi-level approval (Manager → Finance) to procurement vendor selection, PO creation, and delivery tracking |
| **Target_Audience** | Enterprise employees across 4 roles: **Requester** (any employee), **Manager** (department head), **Finance** (budget controller), **Procurement** (purchasing officer) |
| **Functional_Requirements** | 1) Auth + RBAC, 2) Laptop request submission, 3) Manager approval workflow, 4) Finance budget verification, 5) Procurement vendor/PO management, 6) Audit trail, 7) Role-specific dashboards, 8) Notification system |
| **NonFunctional_Requirements** | Role-based access control, full audit trail, responsive UI, sub-2s page loads, MySQL with indexed queries, CSRF/XSS protection, input sanitization |
| **User_Scenarios** | Requester submits laptop request → Manager approves/rejects → Finance verifies budget → Procurement selects vendor & creates PO → Delivery tracked → Request completed |
| **UI_UX_Guidelines** | Clean corporate/enterprise look, light mode, professional typography (Inter font), clear data tables, status badges, role-adaptive dashboard layouts |
| **Technical_Constraints** | Laravel 11 (backend), React 19 + TypeScript + Vite (frontend), MySQL 8 (database), Laravel Sanctum (auth), Zustand (state), Vanilla CSS (styling) |
| **Assumptions** | Single-tenant enterprise app, MySQL database, English UI, all users pre-registered by admin, no self-registration |

---

## SPARC Phase Documents

Each phase is documented in its own file under `docs/`:

### 1. Specification → [`docs/specification.md`](docs/specification.md)
Comprehensive requirements document covering functional/non-functional requirements, user scenarios, user flows, UI/UX guidelines, and the proposed file structure.

### 2. Pseudocode → [`docs/pseudocode.md`](docs/pseudocode.md)
High-level pseudocode outline for all key modules: state machine, RBAC, approval chain, dashboard aggregation, and notification dispatch.

### 3. Architecture → [`docs/architecture.md`](docs/architecture.md)
System architecture definition including tech stack justification, directory structure, data models, API contracts, and system diagrams.

### 4. Refinement → [`docs/refinement.md`](docs/refinement.md)
Iterative improvement plan covering performance optimization, security hardening, code quality review, and N+1 query elimination.

### 5. Completion → [`docs/completion.md`](docs/completion.md)
Final deployment plan including testing strategy, environment configuration, user documentation, and post-deployment monitoring.

---

## Conventions

All development follows the standards defined in [`X2-CONVENTIONS.md`](X2-CONVENTIONS.md):
- 4-space indentation, 80-char line limit
- `snake_case` for variables/functions, `PascalCase` for classes
- `src/`, `tests/`, `docs/`, `configs/` directory structure
- Atomic commits with imperative messages
- 80% test coverage target
- No secrets in codebase — environment variables only

---

## Notes

- All documentation is organized in markdown files within `docs/`.
- Development is done exclusively with **Antigravity AI** (no Aider CLI).
- Each SPARC phase document must be completed and reviewed before proceeding to code execution.
