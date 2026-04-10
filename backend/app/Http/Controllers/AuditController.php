<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuditController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        
        if ($user->role->value === 'requester') {
            abort(403, 'Unauthorized access to global audit logs.');
        }

        $query = AuditLog::with(['actor:id,name', 'procurementRequest:id,laptop_brand,laptop_model'])
            ->orderByDesc('created_at');

        if ($request->filled('actor_id')) {
            $query->where('actor_id', $request->actor_id);
        }
        if ($request->filled('request_id')) {
            $query->where('request_id', $request->request_id);
        }
        if ($request->filled('action')) {
            $query->where('action', 'like', '%' . $request->action . '%');
        }
        if ($request->filled('start_date')) {
            $query->whereDate('created_at', '>=', $request->start_date);
        }
        if ($request->filled('end_date')) {
            $query->whereDate('created_at', '<=', $request->end_date);
        }

        $logs = $query->paginate(25);

        return \App\Http\Resources\AuditResource::collection($logs);
    }
}
