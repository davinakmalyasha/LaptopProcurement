<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreVendorRequest;
use App\Models\Vendor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VendorController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $vendors = Vendor::where('is_active', true)
            ->orderBy('name')
            ->get();

        return response()->json(['data' => $vendors]);
    }

    public function store(StoreVendorRequest $request): JsonResponse
    {
        $vendor = Vendor::create($request->validated());

        return response()->json([
            'message' => 'Vendor created.',
            'data' => $vendor,
        ], 201);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $vendor = Vendor::findOrFail($id);
        return response()->json(['data' => $vendor]);
    }

    public function update(StoreVendorRequest $request, int $id): JsonResponse
    {
        $vendor = Vendor::findOrFail($id);
        $vendor->update($request->validated());

        return response()->json([
            'message' => 'Vendor updated.',
            'data' => $vendor->fresh(),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $vendor = Vendor::findOrFail($id);
        $vendor->update(['is_active' => false]);

        return response()->json(['message' => 'Vendor deactivated.']);
    }
}
