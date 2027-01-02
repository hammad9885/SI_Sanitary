<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Support\SecureAuth;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function edit(): Response
    {
        /** @var Admin $admin */
        $admin = Auth::guard('admin')->user();

        return Inertia::render('admin/Profile', [
            'admin' => $admin->only(['name', 'email']),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        /** @var Admin $user */
        $user = Auth::guard('admin')->user();

        $rules = [
            'name' => ['required', 'string', 'max:100'],
            'email' => [
                'required', 'string', 'max:150', 'email:rfc',
                SecureAuth::noControlCharacters(),
                Rule::unique('admins', 'email')->ignore($user->id),
            ],
            'password' => ['nullable', 'string', 'min:8', 'confirmed'],
        ];

        if ($request->filled('password')) {
            $rules['current_password'] = ['required', 'string', Rule::currentPassword()->guard('admin')];
        }

        $data = $request->validate($rules);

        $user->name = $data['name'];
        $user->email = $data['email'];

        if (! empty($data['password'])) {
            $user->password = Hash::make($data['password']);
            // Old remember-me cookies must not survive a password change.
            $user->remember_token = Str::random(60);
        }

        $user->save();

        // Older admin sessions now fail the password hash check on their next request.
        $request->session()->put('password_hash_admin', $user->getAuthPassword());

        return back()->with('success', 'Admin profile updated.');
    }
}
