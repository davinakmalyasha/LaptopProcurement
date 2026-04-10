<?php

namespace App\Services;

use App\Models\AuditLog;

class AuditService
{
    /**
     * Log a state transition for a procurement request.
     */
    public function log(
        int $requestId,
        int $actorId,
        ?string $oldStatus,
        string $newStatus,
        ?string $comments = null
    ): AuditLog {
        return AuditLog::create([
            'request_id' => $requestId,
            'actor_id' => $actorId,
            'action' => $oldStatus
                ? "{$oldStatus} → {$newStatus}"
                : "Created as {$newStatus}",
            'old_status' => $oldStatus,
            'new_status' => $newStatus,
            'comments' => $comments,
            'created_at' => now(),
        ]);
    }
}
