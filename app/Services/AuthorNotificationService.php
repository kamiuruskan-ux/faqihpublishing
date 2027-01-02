<?php

namespace App\Services;

use App\Models\ManuscriptProject;
use App\Models\ProjectMessage;
use Illuminate\Support\Facades\Mail;

class AuthorNotificationService
{
    public static function notifyMilestone(ManuscriptProject $project, string $subject, string $body, bool $alsoChat = true): void
    {
        if ($alsoChat) {
            try {
                ProjectMessage::create([
                    'project_id' => $project->id,
                    'user_id' => null,
                    'sender_role' => 'admin',
                    'sender_name' => 'Notifikasi Redaksi',
                    'message' => "[{$subject}] {$body}",
                    'read_by_admin_at' => now(),
                ]);
            } catch (\Throwable $e) {
                report($e);
            }
        }

        $email = trim((string) $project->author_email);
        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return;
        }

        $portalUrl = route('portal.project', $project->slug);
        $fullBody = "Halo {$project->author_name},\n\n"
            . "{$body}\n\n"
            . "Judul Buku: {$project->title}\n"
            . "Nomor Proyek: {$project->displayProjectNumber()}\n"
            . "Pantau di Portal Penulis: {$portalUrl}\n\n"
            . "Salam hangat,\nTim Redaksi CV. Faqih Karya Publishing";

        try {
            Mail::raw($fullBody, function ($m) use ($email, $subject) {
                $m->to($email)->subject("{$subject} — Faqih Publishing");
            });
        } catch (\Throwable $e) {
            report($e);
        }
    }
}
