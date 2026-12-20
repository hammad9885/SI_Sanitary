<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Inquiry;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class InquiryController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/Inquiries', [
            'inquiries' => Inquiry::latest()->paginate(15),
        ]);
    }

    public function markRead(Inquiry $inquiry): RedirectResponse
    {
        $inquiry->update(['is_read' => true]);

        return back()->with('success', 'Message marked as read.');
    }

    public function destroy(Inquiry $inquiry): RedirectResponse
    {
        $inquiry->delete();

        return back()->with('success', 'Message deleted.');
    }
}
