<?php

namespace App\Http\Controllers;

use App\Models\ManuscriptProject;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function showLogin()
    {
        return view('auth.login');
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|string|max:160',
            'password' => 'required|string',
        ]);

        $identifier = strtolower(trim($data['email']));

        // Dukung login via username singkat (superadmin / admin) atau Nomor Proyek Penulis (FKP-2026-001)
        if ($identifier === 'superadmin') {
            $identifier = 'superadmin@faqihpublishing.com';
        } elseif ($identifier === 'admin') {
            $identifier = 'admin@faqihpublishing.com';
        } elseif (!str_contains($identifier, '@')) {
            $proj = ManuscriptProject::whereRaw('LOWER(project_number) = ?', [$identifier])
                ->orWhereRaw('LOWER(slug) = ?', [$identifier])
                ->first();
            if ($proj) {
                $identifier = strtolower($proj->author_email);
            }
        }

        if (Auth::attempt(['email' => $identifier, 'password' => $data['password']], $request->boolean('remember'))) {
            $request->session()->regenerate();
            return Auth::user()->isAdmin()
                ? redirect()->route('admin.dashboard')
                : redirect()->route('portal.index');
        }

        return back()->withErrors(['email' => 'Email / Nomor Proyek atau kata sandi tidak cocok.'])->onlyInput('email');
    }

    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:160',
            'email' => 'required|email|unique:users,email',
            'phone' => 'nullable|string|max:40',
            'password' => 'required|string|min:6|confirmed',
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'role' => 'author',
            'password' => Hash::make($data['password']),
        ]);

        Auth::login($user);
        return redirect()->route('portal.index')->with('success', 'Akun penulis berhasil dibuat!');
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->route('home');
    }
}
