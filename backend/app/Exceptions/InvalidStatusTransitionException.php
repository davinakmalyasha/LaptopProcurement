<?php

namespace App\Exceptions;

class InvalidStatusTransitionException extends ProcurementException
{
    protected $statusCode = 422;

    public function __construct(string $from, string $to)
    {
        parent::__construct("Invalid status transition from '{$from}' to '{$to}'.");
    }
}
