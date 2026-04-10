<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BudgetAllocation extends Model
{
    use HasFactory;

    protected $fillable = [
        'department',
        'fiscal_year',
        'total_budget',
        'used_budget',
    ];

    protected function casts(): array
    {
        return [
            'fiscal_year' => 'integer',
            'total_budget' => 'decimal:2',
            'used_budget' => 'decimal:2',
        ];
    }

    /**
     * Get remaining budget for this allocation.
     */
    public function remaining(): float
    {
        return (float) $this->total_budget - (float) $this->used_budget;
    }
}
