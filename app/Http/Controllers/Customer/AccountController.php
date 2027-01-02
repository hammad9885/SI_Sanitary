<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Support\SecureAuth;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function index(): Response
    {
        /** @var \App\Models\Customer $customer */
        $customer = Auth::guard('customer')->user();

        return Inertia::render('customer/Account', [
            'customer' => $customer->only(['id', 'name', 'email', 'phone', 'created_at']),
            'orders' => Order::where('customer_id', $customer->id)
                ->latest()
                ->get(['id', 'order_number', 'total', 'status', 'created_at']),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        /** @var \App\Models\Customer $customer */
        $customer = Auth::guard('customer')->user();

        $rules = [
            'name' => ['required', 'string', 'max:100'],
            'email' => [
                'required', 'string', 'max:150', 'email:rfc',
                SecureAuth::noControlCharacters(),
                Rule::unique('customers', 'email')->ignore($customer->id),
            ],
            'phone' => ['nullable', 'string', 'max:30'],
            'password' => ['nullable', 'string', 'min:8', 'confirmed'],
        ];

        if ($request->filled('password')) {
            $rules['current_password'] = ['required', 'string', Rule::currentPassword('customer')];
        }

        $data = $request->validate($rules);

        $customer->name = $data['name'];
        $customer->email = $data['email'];
        $customer->phone = $data['phone'] ?? null;

        if (! empty($data['password'])) {
            $customer->password = Hash::make($data['password']);
            // Old remember-me cookies must not survive a password change.
            $customer->remember_token = Str::random(60);
        }

        $customer->save();

        // Older sessions now fail the password hash check on their next request.
        $request->session()->put('password_hash_customer', $customer->getAuthPassword());

        return back()->with('success', 'Account details updated.');
    }
}
