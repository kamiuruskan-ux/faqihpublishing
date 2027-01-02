<?php

namespace App\Http\Controllers;

use App\Models\ManuscriptProject;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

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

    public function showForgotPassword()
    {
        return view('auth.forgot-password');
    }

    public function sendResetLink(Request $request)
    {
        $data = $request->validate(['email' => 'required|email|max:160']);
        $email = strtolower(trim($data['email']));
        $user = User::where('email', $email)->first();

        if ($user) {
            $plainToken = Str::random(48);
            DB::table('password_reset_tokens')->updateOrInsert(
                ['email' => $email],
                ['token' => Hash::make($plainToken), 'created_at' => now()]
            );

            $resetUrl = route('password.reset', ['token' => $plainToken, 'email' => $email]);
            try {
                Mail::raw(
                    "Halo {$user->name},\n\nKami menerima permintaan pengaturan ulang kata sandi akun Portal Penulis Faqih Publishing Anda.\n\nKlik tautan berikut (berlaku 60 menit):\n{$resetUrl}\n\nJika Anda tidak merasa meminta reset sandi, abaikan pesan ini.\n\nSalam,\nTim Redaksi CV. Faqih Karya Publishing",
                    function ($m) use ($email) {
                        $m->to($email)->subject('Atur Ulang Kata Sandi — Faqih Publishing');
                    }
                );
            } catch (\Throwable $e) {
                report($e);
            }
        }

        // Selalu tampilkan pesan netral agar tidak membocorkan daftar email terdaftar
        return back()->with('success', 'Jika email tersebut terdaftar di sistem kami, tautan pengaturan ulang kata sandi telah dikirim ke kotak masuk Anda.');
    }

    public function showResetPassword(Request $request, string $token)
    {
        return view('auth.reset-password', [
            'token' => $token,
            'email' => (string) $request->query('email', ''),
        ]);
    }

    public function resetPassword(Request $request)
    {
        $data = $request->validate([
            'token' => 'required|string',
            'email' => 'required|email|max:160',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $email = strtolower(trim($data['email']));
        $record = DB::table('password_reset_tokens')->where('email', $email)->first();

        if (!$record || !Hash::check($data['token'], $record->token) || now()->diffInMinutes($record->created_at) > 60) {
            return back()->withErrors(['email' => 'Tautan reset kata sandi tidak valid atau sudah kedaluwarsa.'])->onlyInput('email');
        }

        $user = User::where('email', $email)->first();
        if (!$user) {
            return back()->withErrors(['email' => 'Akun tidak ditemukan.']);
        }

        $user->update(['password' => Hash::make($data['password'])]);
        DB::table('password_reset_tokens')->where('email', $email)->delete();

        return redirect()->route('login')->with('success', 'Kata sandi baru berhasil disimpan! Silakan masuk menggunakan kata sandi baru Anda.');
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->route('home');
    }
}
