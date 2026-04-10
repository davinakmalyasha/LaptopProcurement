# Phase 2: Pseudocode

## 2.1 Overview

This document translates the specification into high-level pseudocode organized by module. Each section maps directly to a functional requirement from `specification.md`.

---

## 2.2 Enums & Constants

```
ENUM Role:
    REQUESTER
    MANAGER
    FINANCE
    PROCUREMENT

ENUM RequestStatus:
    DRAFT
    SUBMITTED
    MANAGER_APPROVED
    MANAGER_REJECTED
    FINANCE_APPROVED
    FINANCE_REJECTED
    PO_CREATED
    ORDERED
    DELIVERED
    COMPLETED
    CANCELLED

ENUM Urgency:
    LOW
    MEDIUM
    HIGH
    CRITICAL

ENUM POStatus:
    CREATED
    ORDERED
    SHIPPED
    DELIVERED
```

---

## 2.3 Authentication Module

```
// POST /api/login
FUNCTION login(email, password):
    user = findUserByEmail(email)
    IF user IS NULL OR NOT verifyPassword(password, user.hashed_password):
        INCREMENT failedAttempts(email)
        IF failedAttempts(email) > 5:
            RETURN error("Too many attempts. Try again in 60 seconds.")
        RETURN error("Invalid credentials")
    
    token = createSanctumToken(user)
    RETURN { user: { id, name, email, role }, token }

// POST /api/logout
FUNCTION logout(authenticatedUser):
    revokeCurrentToken(authenticatedUser)
    RETURN success("Logged out")

// GET /api/user
FUNCTION getCurrentUser(authenticatedUser):
    RETURN { user: { id, name, email, role, department } }
```

---

## 2.4 RBAC Middleware

```
// Middleware: CheckRole
FUNCTION checkRole(request, allowedRoles[]):
    user = request.authenticatedUser
    IF user.role NOT IN allowedRoles:
        RETURN error(403, "Forbidden: insufficient permissions")
    PROCEED to next middleware/controller

// Route registration example:
ROUTE GROUP /api WITH middleware(auth:sanctum):
    // Requester routes
    ROUTE GROUP /requests WITH middleware(checkRole:[REQUESTER]):
        POST   /           → RequestController.store
        GET    /           → RequestController.index
        GET    /{id}       → RequestController.show
        PUT    /{id}       → RequestController.update
        POST   /{id}/submit → RequestController.submit
    
    // Manager routes
    ROUTE GROUP /approvals/manager WITH middleware(checkRole:[MANAGER]):
        GET    /pending    → ApprovalController.managerPending
        POST   /{id}/approve → ApprovalController.managerApprove
        POST   /{id}/reject  → ApprovalController.managerReject
    
    // Finance routes
    ROUTE GROUP /approvals/finance WITH middleware(checkRole:[FINANCE]):
        GET    /pending    → ApprovalController.financePending
        POST   /{id}/approve → ApprovalController.financeApprove
        POST   /{id}/reject  → ApprovalController.financeReject
    
    // Procurement routes
    ROUTE GROUP /procurement WITH middleware(checkRole:[PROCUREMENT]):
        GET    /pending          → ProcurementController.pending
        POST   /{id}/create-po  → ProcurementController.createPO
        PUT    /po/{id}/status  → ProcurementController.updatePOStatus
        // Vendor CRUD
        RESOURCE /vendors       → VendorController

    // Shared routes (all roles)
    GET    /dashboard       → DashboardController.index
    GET    /notifications   → NotificationController.index
    POST   /notifications/read-all → NotificationController.markAllRead
```

---

## 2.5 Request Module (Requester)

```
// Store a new request (DRAFT)
FUNCTION storeRequest(authenticatedUser, requestData):
    VALIDATE requestData:
        brand       → required, in [Lenovo, HP, Dell, Asus, Apple]
        model       → required, string, max 100
        processor   → required, in [i5, i7, i9, Ryzen5, Ryzen7, M-series]
        ram         → required, in [8, 16, 32, 64]
        storage     → required, in [256, 512, 1024]
        purpose     → required, string, min 20
        urgency     → required, in [low, medium, high, critical]
        notes       → nullable, string, max 500

    request = CREATE ProcurementRequest:
        requester_id = authenticatedUser.id
        laptop_brand = requestData.brand
        laptop_model = requestData.model
        processor    = requestData.processor
        ram_gb       = requestData.ram
        storage_gb   = requestData.storage
        purpose      = requestData.purpose
        urgency      = requestData.urgency
        notes        = requestData.notes
        status       = DRAFT

    logAudit(request.id, authenticatedUser.id, NULL, DRAFT, "Request created")
    RETURN request

// Submit a draft request
FUNCTION submitRequest(authenticatedUser, requestId):
    request = findRequestById(requestId)
    
    IF request.requester_id != authenticatedUser.id:
        RETURN error(403, "Not your request")
    IF request.status != DRAFT:
        RETURN error(422, "Can only submit DRAFT requests")

    BEGIN TRANSACTION:
        request.status = SUBMITTED
        request.submitted_at = NOW()
        SAVE request
        
        logAudit(request.id, authenticatedUser.id, DRAFT, SUBMITTED, "Request submitted")
        
        // Notify manager(s) in requester's department
        managers = findUsersByRoleAndDepartment(MANAGER, authenticatedUser.department)
        FOR EACH manager IN managers:
            createNotification(manager.id, "New laptop request from {authenticatedUser.name}", request.id)
    COMMIT

    RETURN request

// List requests for requester
FUNCTION listMyRequests(authenticatedUser, filters):
    RETURN ProcurementRequest
        .WHERE(requester_id = authenticatedUser.id)
        .WHERE(status IN filters.statuses IF provided)
        .ORDER_BY(created_at DESC)
        .PAGINATE(20)
```

---

## 2.6 Approval Module (Manager + Finance)

```
// Manager approves a request
FUNCTION managerApprove(authenticatedUser, requestId, comments):
    request = findRequestById(requestId)
    
    IF request.status != SUBMITTED:
        RETURN error(422, "Request is not in SUBMITTED status")

    BEGIN TRANSACTION:
        request.status = MANAGER_APPROVED
        SAVE request
        
        CREATE Approval:
            request_id  = requestId
            approver_id = authenticatedUser.id
            role        = MANAGER
            decision    = APPROVED
            comments    = comments
            decided_at  = NOW()
        
        logAudit(request.id, authenticatedUser.id, SUBMITTED, MANAGER_APPROVED, comments)
        
        // Notify finance team
        financeUsers = findUsersByRole(FINANCE)
        FOR EACH financeUser IN financeUsers:
            createNotification(financeUser.id, "Request #{requestId} approved by manager, pending budget review", request.id)
        
        // Notify requester
        createNotification(request.requester_id, "Your request #{requestId} has been approved by manager", request.id)
    COMMIT

    RETURN request

// Manager rejects a request
FUNCTION managerReject(authenticatedUser, requestId, reason):
    VALIDATE: reason is required, min 10 chars
    
    request = findRequestById(requestId)
    IF request.status != SUBMITTED:
        RETURN error(422, "Request is not in SUBMITTED status")

    BEGIN TRANSACTION:
        request.status = MANAGER_REJECTED
        SAVE request
        
        CREATE Approval:
            request_id  = requestId
            approver_id = authenticatedUser.id
            role        = MANAGER
            decision    = REJECTED
            comments    = reason
            decided_at  = NOW()
        
        logAudit(request.id, authenticatedUser.id, SUBMITTED, MANAGER_REJECTED, reason)
        createNotification(request.requester_id, "Your request #{requestId} has been rejected by manager: {reason}", request.id)
    COMMIT

    RETURN request

// Finance approves — similar pattern with budget check
FUNCTION financeApprove(authenticatedUser, requestId, costCenter, comments):
    request = findRequestById(requestId)
    IF request.status != MANAGER_APPROVED:
        RETURN error(422, "Request must be manager-approved first")

    // Check budget availability
    budget = findBudget(request.requester.department, currentFiscalYear())
    estimatedCost = estimateLaptopCost(request)
    
    IF budget.remaining() < estimatedCost:
        RETURN error(422, "Insufficient budget. Remaining: {budget.remaining()}, Required: {estimatedCost}")

    BEGIN TRANSACTION:
        request.status = FINANCE_APPROVED
        request.cost_center = costCenter
        request.estimated_cost = estimatedCost
        SAVE request
        
        budget.used_budget += estimatedCost
        SAVE budget
        
        CREATE Approval:
            request_id  = requestId
            approver_id = authenticatedUser.id
            role        = FINANCE
            decision    = APPROVED
            comments    = comments
            decided_at  = NOW()
        
        logAudit(request.id, authenticatedUser.id, MANAGER_APPROVED, FINANCE_APPROVED, comments)
        
        // Notify procurement
        procurementUsers = findUsersByRole(PROCUREMENT)
        FOR EACH procUser IN procurementUsers:
            createNotification(procUser.id, "Request #{requestId} budget approved, ready for PO", request.id)
    COMMIT

    RETURN request

// Finance reject — similar to manager reject but from MANAGER_APPROVED status
FUNCTION financeReject(authenticatedUser, requestId, reason):
    VALIDATE: reason is required
    request = findRequestById(requestId)
    IF request.status != MANAGER_APPROVED:
        RETURN error(422)

    BEGIN TRANSACTION:
        request.status = FINANCE_REJECTED
        SAVE request
        CREATE Approval(request_id, authenticatedUser.id, FINANCE, REJECTED, reason, NOW())
        logAudit(request.id, authenticatedUser.id, MANAGER_APPROVED, FINANCE_REJECTED, reason)
        createNotification(request.requester_id, "Request #{requestId} rejected by finance: {reason}", request.id)
    COMMIT

    RETURN request
```

---

## 2.7 Procurement Module

```
// Create Purchase Order
FUNCTION createPO(authenticatedUser, requestId, vendorId):
    request = findRequestById(requestId)
    IF request.status != FINANCE_APPROVED:
        RETURN error(422, "Request must be finance-approved")
    
    vendor = findVendorById(vendorId)
    IF vendor IS NULL:
        RETURN error(404, "Vendor not found")

    BEGIN TRANSACTION:
        poNumber = generatePONumber()  // e.g., "PO-2026-00001"
        
        purchaseOrder = CREATE PurchaseOrder:
            request_id  = requestId
            vendor_id   = vendorId
            po_number   = poNumber
            total_cost  = request.estimated_cost
            status      = CREATED
            created_by  = authenticatedUser.id
        
        request.status = PO_CREATED
        SAVE request
        
        logAudit(request.id, authenticatedUser.id, FINANCE_APPROVED, PO_CREATED, "PO #{poNumber} created with vendor {vendor.name}")
        createNotification(request.requester_id, "PO created for your request #{requestId}", request.id)
    COMMIT

    RETURN purchaseOrder

// Update PO Status (progression: CREATED → ORDERED → SHIPPED → DELIVERED)
FUNCTION updatePOStatus(authenticatedUser, poId, newStatus):
    po = findPOById(poId)
    request = po.request
    
    // Validate transition
    validTransitions = {
        CREATED: [ORDERED],
        ORDERED: [SHIPPED],
        SHIPPED: [DELIVERED]
    }
    
    IF newStatus NOT IN validTransitions[po.status]:
        RETURN error(422, "Invalid status transition")

    BEGIN TRANSACTION:
        oldPOStatus = po.status
        po.status = newStatus
        SAVE po
        
        // Map PO status to request status
        IF newStatus == ORDERED:
            request.status = ORDERED
        ELSE IF newStatus == DELIVERED:
            request.status = DELIVERED
        SAVE request
        
        logAudit(request.id, authenticatedUser.id, request.old_status, request.status, "PO status: {oldPOStatus} → {newStatus}")
        createNotification(request.requester_id, "Your laptop order status: {newStatus}", request.id)
    COMMIT

    RETURN po

// Complete request (after delivery confirmed)
FUNCTION completeRequest(authenticatedUser, requestId):
    request = findRequestById(requestId)
    IF request.status != DELIVERED:
        RETURN error(422)

    BEGIN TRANSACTION:
        request.status = COMPLETED
        request.completed_at = NOW()
        SAVE request
        logAudit(request.id, authenticatedUser.id, DELIVERED, COMPLETED, "Laptop delivered and received")
        createNotification(request.requester_id, "Your laptop request #{requestId} is now complete!", request.id)
    COMMIT

    RETURN request

// Generate PO Number
FUNCTION generatePONumber():
    year = CURRENT_YEAR()
    lastPO = PurchaseOrder.WHERE(YEAR(created_at) = year).ORDER_BY(id DESC).FIRST()
    IF lastPO:
        sequence = extractSequence(lastPO.po_number) + 1
    ELSE:
        sequence = 1
    RETURN "PO-{year}-{padLeft(sequence, 5, '0')}"
```

---

## 2.8 Dashboard Module

```
// Dashboard data — returns different data based on user role
FUNCTION getDashboardData(authenticatedUser):
    role = authenticatedUser.role
    
    SWITCH role:
        CASE REQUESTER:
            RETURN {
                summary: {
                    total:    COUNT requests WHERE requester_id = user.id,
                    pending:  COUNT requests WHERE requester_id = user.id AND status IN [SUBMITTED, MANAGER_APPROVED],
                    approved: COUNT requests WHERE requester_id = user.id AND status IN [FINANCE_APPROVED, PO_CREATED, ORDERED, DELIVERED, COMPLETED],
                    rejected: COUNT requests WHERE requester_id = user.id AND status IN [MANAGER_REJECTED, FINANCE_REJECTED]
                },
                recentRequests: requests WHERE requester_id = user.id ORDER BY created_at DESC LIMIT 10
            }
        
        CASE MANAGER:
            RETURN {
                summary: {
                    pendingReview:   COUNT requests WHERE status = SUBMITTED AND requester.department = user.department,
                    approvedMonth:   COUNT approvals WHERE approver_id = user.id AND decision = APPROVED AND decided_at IN currentMonth(),
                    rejectedMonth:   COUNT approvals WHERE approver_id = user.id AND decision = REJECTED AND decided_at IN currentMonth()
                },
                pendingQueue: requests WHERE status = SUBMITTED AND requester.department = user.department ORDER BY urgency DESC, created_at ASC
            }
        
        CASE FINANCE:
            budget = findBudget(user.department, currentFiscalYear())
            RETURN {
                summary: {
                    pendingBudget:   COUNT requests WHERE status = MANAGER_APPROVED,
                    budgetUtilized:  PERCENTAGE(budget.used_budget / budget.total_budget),
                    approvedMonth:   COUNT approvals WHERE approver_id = user.id AND role = FINANCE AND decided_at IN currentMonth()
                },
                pendingQueue: requests WHERE status = MANAGER_APPROVED ORDER BY urgency DESC, created_at ASC,
                budgetByDepartment: AGGREGATE budgets GROUP BY department
            }
        
        CASE PROCUREMENT:
            RETURN {
                summary: {
                    pendingPO:      COUNT requests WHERE status = FINANCE_APPROVED,
                    activeOrders:   COUNT purchase_orders WHERE status IN [CREATED, ORDERED, SHIPPED],
                    deliveredMonth: COUNT purchase_orders WHERE status = DELIVERED AND updated_at IN currentMonth()
                },
                pendingQueue: requests WHERE status = FINANCE_APPROVED ORDER BY urgency DESC,
                activePOs: purchase_orders WHERE status != DELIVERED ORDER BY created_at DESC,
                vendorStats: vendors WITH count(purchase_orders) AND avg(rating) ORDER BY rating DESC
            }
```

---

## 2.9 Notification Module

```
// Create notification (internal helper)
FUNCTION createNotification(userId, message, requestId):
    CREATE Notification:
        user_id    = userId
        message    = message
        request_id = requestId
        read_at    = NULL
        created_at = NOW()

// Get notifications for user
FUNCTION getNotifications(authenticatedUser):
    RETURN Notification
        .WHERE(user_id = authenticatedUser.id)
        .ORDER_BY(created_at DESC)
        .PAGINATE(20)

// Get unread count
FUNCTION getUnreadCount(authenticatedUser):
    RETURN COUNT Notification WHERE user_id = authenticatedUser.id AND read_at IS NULL

// Mark single notification as read
FUNCTION markAsRead(authenticatedUser, notificationId):
    notification = findNotificationById(notificationId)
    IF notification.user_id != authenticatedUser.id:
        RETURN error(403)
    notification.read_at = NOW()
    SAVE notification

// Mark all as read
FUNCTION markAllAsRead(authenticatedUser):
    UPDATE Notification SET read_at = NOW()
        WHERE user_id = authenticatedUser.id AND read_at IS NULL
```

---

## 2.10 Audit Trail Module

```
// Log audit entry (internal helper, never exposed as API for writes)
FUNCTION logAudit(requestId, actorId, oldStatus, newStatus, comments):
    CREATE AuditLog:
        request_id = requestId
        actor_id   = actorId
        action     = "{oldStatus} → {newStatus}"
        old_status = oldStatus
        new_status = newStatus
        comments   = comments
        created_at = NOW()

// Get audit trail for a request
FUNCTION getAuditTrail(authenticatedUser, requestId):
    request = findRequestById(requestId)
    
    // Access check: requester can see own, others based on role
    IF authenticatedUser.role == REQUESTER AND request.requester_id != authenticatedUser.id:
        RETURN error(403)
    
    RETURN AuditLog
        .WHERE(request_id = requestId)
        .WITH(actor)  // eager load actor user
        .ORDER_BY(created_at ASC)
```

---

## Reflection

### Alignment with Specification
- Every functional requirement (FR-01 through FR-08) has corresponding pseudocode
- State transitions are explicitly validated before execution
- All database mutations use transactions for consistency
- Notification dispatch is integrated into every state change

### Potential Issues Identified
1. **Budget estimation** — `estimateLaptopCost()` needs a pricing lookup table or manual input; currently a placeholder
2. **Department-based manager routing** — assumes managers are assigned to departments; needs a department field on users table
3. **Concurrent approvals** — if two managers try to approve simultaneously, the status check prevents double-processing (database-level locking recommended)

### Alternatives Considered
- **Event-driven architecture** (Laravel Events + Listeners) instead of inline notification dispatch — decided to keep inline for v1 simplicity, refactor in Phase 4
- **Policy-based authorization** (Laravel Policies) instead of middleware role checks — will implement in Phase 3 for fine-grained access control
