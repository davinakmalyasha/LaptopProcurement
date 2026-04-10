<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreRequestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'laptop_brand' => ['required', 'string', 'in:Lenovo,HP,Dell,Asus,Apple'],
            'laptop_model' => ['required', 'string', 'max:100'],
            'processor' => ['required', 'string', 'in:i5,i7,i9,Ryzen 5,Ryzen 7,M-series'],
            'ram_gb' => ['required', 'integer', 'in:8,16,32,64'],
            'storage_gb' => ['required', 'integer', 'in:256,512,1024'],
            'purpose' => ['required', 'string', 'min:20'],
            'urgency' => ['required', 'string', 'in:low,medium,high,critical'],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'purpose.min' => 'Purpose must be at least 20 characters.',
            'laptop_brand.in' => 'Invalid laptop brand.',
            'processor.in' => 'Invalid processor type.',
            'ram_gb.in' => 'RAM must be 8, 16, 32, or 64 GB.',
            'storage_gb.in' => 'Storage must be 256, 512, or 1024 GB.',
        ];
    }
}
