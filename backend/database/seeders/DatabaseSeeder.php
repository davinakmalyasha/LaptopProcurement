<?php

namespace Database\Seeders;

use App\Models\BudgetAllocation;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedUsers();
        $this->seedBudgets();
        $this->seedVendors();
        $this->seedRequests();
    }

    private function seedUsers(): void
    {
        $users = [
            ['name' => 'Budi Santoso', 'email' => 'budi@company.com', 'role' => 'requester', 'department' => 'Engineering'],
            ['name' => 'Siti Rahayu', 'email' => 'siti@company.com', 'role' => 'requester', 'department' => 'Marketing'],
            ['name' => 'Ahmad Fauzi', 'email' => 'ahmad@company.com', 'role' => 'manager', 'department' => 'Engineering'],
            ['name' => 'Dewi Lestari', 'email' => 'dewi@company.com', 'role' => 'manager', 'department' => 'Marketing'],
            ['name' => 'Rizky Pratama', 'email' => 'rizky@company.com', 'role' => 'finance', 'department' => 'Finance'],
            ['name' => 'Mega Purnama', 'email' => 'mega@company.com', 'role' => 'procurement', 'department' => 'Procurement'],
        ];

        foreach ($users as $userData) {
            User::create(array_merge($userData, ['password' => 'password']));
        }
    }

    private function seedBudgets(): void
    {
        $budgets = [
            ['department' => 'Engineering', 'fiscal_year' => 2026, 'total_budget' => 500000000],
            ['department' => 'Marketing', 'fiscal_year' => 2026, 'total_budget' => 300000000],
            ['department' => 'Finance', 'fiscal_year' => 2026, 'total_budget' => 200000000],
            ['department' => 'Procurement', 'fiscal_year' => 2026, 'total_budget' => 150000000],
        ];

        foreach ($budgets as $budget) {
            BudgetAllocation::create($budget);
        }
    }

    private function seedVendors(): void
    {
        $vendors = [
            ['name' => 'PT Laptop Indonesia', 'contact_person' => 'Andi', 'email' => 'vendor1@mail.com', 'phone' => '021-1234567', 'rating' => 4.5],
            ['name' => 'CV Digital Nusantara', 'contact_person' => 'Beni', 'email' => 'vendor2@mail.com', 'phone' => '021-7654321', 'rating' => 4.2],
            ['name' => 'Toko Komputer Jaya', 'contact_person' => 'Citra', 'email' => 'vendor3@mail.com', 'phone' => '021-9876543', 'rating' => 3.8],
        ];

        foreach ($vendors as $vendor) {
            Vendor::create($vendor);
        }
    }

    private function seedRequests(): void
    {
        $budi = User::where('email', 'budi@company.com')->first();
        $siti = User::where('email', 'siti@company.com')->first();

        // 3 DRAFT
        \App\Models\ProcurementRequest::factory(3)->create(['requester_id' => $budi->id, 'status' => \App\Enums\RequestStatus::DRAFT]);
        
        // 2 SUBMITTED
        \App\Models\ProcurementRequest::factory(2)->create(['requester_id' => $siti->id, 'status' => \App\Enums\RequestStatus::SUBMITTED]);

        // 2 MANAGER_APPROVED
        \App\Models\ProcurementRequest::factory(2)->create(['requester_id' => $budi->id, 'status' => \App\Enums\RequestStatus::MANAGER_APPROVED]);

        // 1 FINANCE_APPROVED
        \App\Models\ProcurementRequest::factory(1)->create(['requester_id' => $siti->id, 'status' => \App\Enums\RequestStatus::FINANCE_APPROVED]);

        // 1 PO_CREATED
        $reqPo = \App\Models\ProcurementRequest::factory()->create(['requester_id' => $budi->id, 'status' => \App\Enums\RequestStatus::PO_CREATED]);
        \App\Models\PurchaseOrder::create([
            'request_id' => $reqPo->id,
            'vendor_id' => 1,
            'po_number' => 'PO-202604-0001',
            'total_cost' => 15000000,
            'status' => 'ordered',
            'created_by' => User::where('role', 'procurement')->first()->id,
        ]);

        // 1 COMPLETED
        \App\Models\ProcurementRequest::factory()->create([
            'requester_id' => $siti->id, 
            'status' => \App\Enums\RequestStatus::COMPLETED,
            'completed_at' => now(),
        ]);
    }
}
