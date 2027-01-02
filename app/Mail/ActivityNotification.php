<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ActivityNotification extends Mailable
{
    use Queueable, SerializesModels;

    /** @param array<string, mixed> $context */
    public function __construct(
        public string $subjectLine,
        public string $body,
        public array $context = [],
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: $this->subjectLine);
    }

    public function content(): Content
    {
        return new Content(view: 'emails.activity-notification');
    }
}
