import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import CustomerAuthLayout from '@/components/CustomerAuthLayout';
import { Field } from '@/components/Ui';

type Props = { token: string; email: string };

export default function ResetPassword({ token, email }: Props) {
    const form = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    return (
        <CustomerAuthLayout
            title="Choose a new password."
            eyebrow="Account recovery"
            subtitle="Use at least 8 characters. Your new password will take effect immediately."
        >
            <form
                onSubmit={(event: FormEvent) => {
                    event.preventDefault();
                    form.clearErrors();

                    if (form.data.password !== form.data.password_confirmation) {
                        form.setError('password_confirmation', 'The password confirmation does not match.');
                        return;
                    }

                    form.post('/reset-password', { preserveScroll: true });
                }}
                className="space-y-5"
            >
                <input type="hidden" name="token" value={form.data.token} />

                <Field label="Email address" error={form.errors.email}>
                    <input
                        type="email"
                        readOnly
                        className="field bg-neutral-50 text-neutral-500"
                        value={form.data.email}
                    />
                </Field>

                <Field label="New password" error={form.errors.password}>
                    <input
                        type="password"
                        autoFocus
                        autoComplete="new-password"
                        required
                        minLength={8}
                        className={`field ${form.errors.password ? 'field-error' : ''}`}
                        value={form.data.password}
                        onChange={(event) => form.setData('password', event.target.value)}
                        placeholder="At least 8 characters"
                    />
                </Field>

                <Field label="Confirm new password" error={form.errors.password_confirmation}>
                    <input
                        type="password"
                        autoComplete="new-password"
                        required
                        minLength={8}
                        className={`field ${form.errors.password_confirmation ? 'field-error' : ''}`}
                        value={form.data.password_confirmation}
                        onChange={(event) => form.setData('password_confirmation', event.target.value)}
                        placeholder="Repeat your password"
                    />
                </Field>

                <button type="submit" disabled={form.processing} className="btn btn-dark w-full disabled:opacity-50">
                    {form.processing ? 'Saving...' : 'Save new password'}
                </button>
            </form>

            <p className="mt-7 text-center text-xs text-neutral-500">
                <Link href="/login" className="font-semibold text-ink link-underline">Back to sign in</Link>
            </p>
        </CustomerAuthLayout>
    );
}
