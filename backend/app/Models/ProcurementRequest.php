<?php

namespace App\Models;

use App\Enums\RequestStatus;
use App\Enums\Urgency;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class ProcurementRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'requester_id',
        'laptop_brand',
        'laptop_model',
        'processor',
        'ram_gb',
        'storage_gb',
        'purpose',
        'urgency',
        'notes',
        'status',
        'cost_center',
        'estimated_cost',
        'submitted_at',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'status' => RequestStatus::class,
            'urgency' => Urgency::class,
            'ram_gb' => 'integer',
            'storage_gb' => 'integer',
            'estimated_cost' => 'decimal:2',
            'submitted_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requester_id');
    }

    public function approvals(): HasMany
    {
        return $this->hasMany(Approval::class, 'request_id');
    }

    public function purchaseOrder(): HasOne
    {
        return $this->hasOne(PurchaseOrder::class, 'request_id');
    }

    public function auditLogs(): HasMany
    {
        return $this->hasMany(AuditLog::class, 'request_id');
    }
}
