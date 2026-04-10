<?php

namespace App\Enums;

enum RequestStatus: string
{
    case DRAFT = 'draft';
    case SUBMITTED = 'submitted';
    case MANAGER_APPROVED = 'manager_approved';
    case MANAGER_REJECTED = 'manager_rejected';
    case FINANCE_APPROVED = 'finance_approved';
    case FINANCE_REJECTED = 'finance_rejected';
    case PO_CREATED = 'po_created';
    case ORDERED = 'ordered';
    case DELIVERED = 'delivered';
    case COMPLETED = 'completed';
    case CANCELLED = 'cancelled';
}
