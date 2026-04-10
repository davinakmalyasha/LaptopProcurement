<?php

namespace App\Services;

use App\Models\Notification;

class NotificationService
{
    /**
     * Create an in-app notification for a user.
     */
    public function notify(int $userId, string $message, ?int $requestId = null): Notification
    {
        return Notification::create([
            'user_id' => $userId,
            'request_id' => $requestId,
            'message' => $message,
        ]);
    }

    /**
     * Notify multiple users with the same message.
     */
    public function notifyMany(array $userIds, string $message, ?int $requestId = null): void
    {
        foreach ($userIds as $userId) {
            $this->notify($userId, $message, $requestId);
        }
    }
}
