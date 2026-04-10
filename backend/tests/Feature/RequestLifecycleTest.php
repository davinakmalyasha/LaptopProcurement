<?php

namespace Tests\Feature;

use App\Enums\RequestStatus;
use App\Models\User;
use App\Models\ProcurementRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RequestLifecycleTest extends TestCase
{
    use RefreshDatabase;

    public function test_requester_can_create_draft_request()
    {
        $user = User::factory()->create(['role' => 'requester']);

        $response = $this->actingAs($user)->postJson('/api/requests', [
            'laptop_brand' => 'Dell',
            'laptop_model' => 'XPS 15',
            'processor' => 'i7',
            'ram_gb' => 16,
            'storage_gb' => 512,
            'purpose' => 'Development work for high performance systems',
            'urgency' => 'high',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.status', RequestStatus::DRAFT->value);

        $this->assertDatabaseHas('procurement_requests', [
            'laptop_brand' => 'Dell',
            'status' => RequestStatus::DRAFT->value,
        ]);
    }

    public function test_requester_can_submit_draft()
    {
        $user = User::factory()->create(['role' => 'requester']);
        $request = ProcurementRequest::factory()->create([
            'requester_id' => $user->id,
            'status' => RequestStatus::DRAFT,
        ]);

        $response = $this->actingAs($user)->postJson("/api/requests/{$request->id}/submit");

        $response->assertStatus(200)
            ->assertJsonPath('data.status', RequestStatus::SUBMITTED->value);

        $this->assertDatabaseHas('procurement_requests', [
            'id' => $request->id,
            'status' => RequestStatus::SUBMITTED->value,
        ]);

        $this->assertDatabaseHas('audit_logs', [
            'request_id' => $request->id,
            'new_status' => RequestStatus::SUBMITTED->value,
        ]);
    }

    public function test_requester_cannot_cancel_already_approved_request()
    {
        $user = User::factory()->create(['role' => 'requester']);
        $request = ProcurementRequest::factory()->create([
            'requester_id' => $user->id,
            'status' => RequestStatus::PO_CREATED,
        ]);

        $response = $this->actingAs($user)->postJson("/api/requests/{$request->id}/cancel");

        $response->assertStatus(422)
            ->assertJsonPath('message', "This request cannot be cancelled in status: po_created");
    }
}
