<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProductionJob;
use Illuminate\Support\Facades\Auth;

class AdminStudioJobController extends Controller
{
    public function retry(ProductionJob $job)
    {
        $job->update([
            'status' => 'queued',
            'started_at' => null,
            'completed_at' => null,
            'result_message' => 'Dimasukkan ulang ke antrean oleh ' . Auth::user()->name,
        ]);

        return redirect()->to(route('admin.dashboard') . '#dashboard')
            ->with('success', "Job #{$job->id} ({$job->job_type}) berhasil dimasukkan ulang ke antrean Studio Bridge.");
    }

    public function cancel(ProductionJob $job)
    {
        $job->update([
            'status' => 'failed',
            'completed_at' => now(),
            'result_message' => 'Dibatalkan manual oleh ' . Auth::user()->name,
        ]);

        return redirect()->to(route('admin.dashboard') . '#dashboard')
            ->with('success', "Job #{$job->id} ({$job->job_type}) dibatalkan dari antrean.");
    }
}
