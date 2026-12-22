import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import CustomerAuthLayout from '@/components/CustomerAuthLayout';
import { Field } from '@/components/Ui';

export default function ForgotPassword() {
    const form = useForm({ email: '' });

    return (
        <CustomerAuthLayout
            title="Reset your password."
            eyebrow="Account recovery"
            subtitle="Enter your email and we’ll send you a secure link to choose a new password."
        >
            <form
                onSubmit={(event: FormEvent) => {
                    event.preventDefault();
                    form.post('/forgot-password', { preserveScroll: true, onSuccess: () => form.reset() });
                }}
                className="space-y-5"
            >
                <Field label="Email address" error={form.errors.email}>
                    <input
                        type="email"
                        autoFocus
                        autoComplete="email"
                        required
                        maxLength={150}
                        className={`field ${form.errors.email ? 'field-error' : ''}`}
                        value={form.data.email}
                        onChange={(event) => form.setData('email', event.target.value)}
                        placeholder="you@example.com"
                    />
                </Field>

                <button type="submit" disabled={form.processing} className="btn btn-dark w-full disabled:opacity-50">
                    {form.processing ? 'Sending link...' : 'Send reset link'}
                </button>
            </form>

            <p className="mt-7 text-center text-xs text-neutral-500">
                Remembered it?{' '}
                <Link href="/login" className="font-semibold text-ink link-underline">Back to sign in</Link>
            </p>
        </CustomerAuthLayout>
    );
}
