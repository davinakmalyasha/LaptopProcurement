<?php

namespace App\Enums;

enum POStatus: string
{
    case CREATED = 'created';
    case ORDERED = 'ordered';
    case SHIPPED = 'shipped';
    case DELIVERED = 'delivered';
}
