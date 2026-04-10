<?php

namespace Database\Factories;

use App\Enums\RequestStatus;
use App\Models\ProcurementRequest;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProcurementRequest>
 */
class ProcurementRequestFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'requester_id' => User::factory(),
            'laptop_brand' => $this->faker->randomElement(['Dell', 'HP', 'Lenovo', 'Apple']),
            'laptop_model' => $this->faker->word . ' ' . $this->faker->numberBetween(1, 999),
            'processor' => $this->faker->randomElement(['i5', 'i7', 'i9', 'M1', 'M2', 'M3']),
            'ram_gb' => $this->faker->randomElement([8, 16, 32, 64]),
            'storage_gb' => $this->faker->randomElement([256, 512, 1024]),
            'purpose' => $this->faker->sentence(),
            'urgency' => $this->faker->randomElement(['low', 'medium', 'high', 'critical']),
            'status' => RequestStatus::DRAFT,
            'estimated_cost' => $this->faker->numberBetween(10000000, 30000000),
        ];
    }
}
