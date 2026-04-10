<?php

namespace App\Exceptions;

use Exception;

class ProcurementException extends Exception
{
    protected $statusCode = 422;

    public function getStatusCode(): int
    {
        return $this->statusCode;
    }
}
