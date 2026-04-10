<?php

namespace App\Exceptions;

class InsufficientBudgetException extends ProcurementException
{
    protected $statusCode = 422;

    public function __construct(string $department)
    {
        parent::__construct("Insufficient budget for department: {$department}.");
    }
}
