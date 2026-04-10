<?php

namespace App\Enums;

enum Role: string
{
    case REQUESTER = 'requester';
    case MANAGER = 'manager';
    case FINANCE = 'finance';
    case PROCUREMENT = 'procurement';
}
