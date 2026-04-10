<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\User;
use App\Models\ProcurementRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RBACPermissionTest extends TestCase
{
    use RefreshDatabase;

    public function test_requester_cannot_view_audit_trail_for_others()
    {
        $otherUser = User::factory()->create(['role' => Role::REQUESTER]);
        $request = ProcurementRequest::factory()->create(['requester_id' => $otherUser->id]);
        
        $user = User::factory()->create(['role' => Role::REQUESTER]);

        $response = $this->actingAs($user)->getJson("/api/requests/{$request->id}");

        $response->assertStatus(403);
    }

    public function test_manager_can_view_audit_trail_for_any_request()
    {
        $requester = User::factory()->create(['role' => Role::REQUESTER]);
        $request = ProcurementRequest::factory()->create(['requester_id' => $requester->id]);
        
        $manager = User::factory()->create(['role' => Role::MANAGER]);

        $response = $this->actingAs($manager)->getJson("/api/requests/{$request->id}");

        $response->assertStatus(200);
    }

    public function test_requester_cannot_access_manager_pending_list()
    {
        $user = User::factory()->create(['role' => Role::REQUESTER]);

        $response = $this->actingAs($user)->getJson('/api/approvals/manager/pending');

        $response->assertStatus(403);
    }
}
