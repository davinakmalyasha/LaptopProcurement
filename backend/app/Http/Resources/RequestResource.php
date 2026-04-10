<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RequestResource extends JsonResource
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
            'requester_id' => $this->requester_id,
            'laptop_brand' => $this->laptop_brand,
            'laptop_model' => $this->laptop_model,
            'processor' => $this->processor,
            'ram_gb' => $this->ram_gb,
            'storage_gb' => $this->storage_gb,
            'purpose' => $this->purpose,
            'urgency' => $this->urgency,
            'status' => $this->status,
            'notes' => $this->notes,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
            
            // Relationships
            'requester' => $this->whenLoaded('requester', function() {
                return [
                    'id' => $this->requester->id,
                    'name' => $this->requester->name,
                    'department' => $this->requester->department,
                ];
            }),
            'approvals' => $this->whenLoaded('approvals'),
            'purchase_order' => $this->whenLoaded('purchaseOrder'),
        ];
    }
}
