<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AuditResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'request_id' => $this->request_id,
            'actor_id' => $this->actor_id,
            'action' => $this->action,
            'old_status' => $this->old_status,
            'new_status' => $this->new_status,
            'comments' => $this->comments,
            'created_at' => $this->created_at,
            
            // Relationships
            'actor' => $this->whenLoaded('actor', function() {
                return [
                    'id' => $this->actor->id,
                    'name' => $this->actor->name,
                ];
            }),
            'procurement_request' => $this->whenLoaded('procurementRequest', function() {
                return [
                    'id' => $this->procurementRequest->id,
                    'laptop_brand' => $this->procurementRequest->laptop_brand,
                    'laptop_model' => $this->procurementRequest->laptop_model,
                ];
            }),
        ];
    }
}
