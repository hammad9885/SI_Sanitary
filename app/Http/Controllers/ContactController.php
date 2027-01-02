<?php

namespace App\Http\Controllers;

use App\Models\Inquiry;
use App\Models\Setting;
use App\Support\StoreNotifications;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    public function show(): Response
    {
        return Inertia::render('Contact');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
            'subject' => ['nullable', 'string', 'max:150'],
            'message' => ['required', 'string', 'max:2000'],
        ]);

        $inquiry = Inquiry::create($validated);

        StoreNotifications::inquiryReceived($inquiry);

        return back()->with('success', Setting::get('contact_success_message', 'Thank you — your message has been received.'));
    }
}
