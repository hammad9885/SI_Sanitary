import { Link, useForm } from '@inertiajs/react';
import { useEffect, useState, type FormEvent } from 'react';
import CustomerAuthLayout from '@/components/CustomerAuthLayout';
import { Field } from '@/components/Ui';
import type { SharedProps } from '@/types';

type Props = SharedProps & { mode: 'login' | 'register' };

type Values = {
    name: string;
    email: string;
    phone: string;
    password: string;
    password_confirmation: string;
    remember: boolean;
};

const initialValues = (mode: 'login' | 'register'): Values => ({
    name: '',
    email: '',
    phone: '',
    password: '',
    password_confirmation: '',
    remember: mode === 'login',
});

function PasswordInput({
    value,
    onChange,
    placeholder,
    autoComplete,
    invalid = false,
    autoFocus = false,
    required = false,
    minLength,
    name,
}: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    autoComplete: string;
    invalid?: boolean;
    autoFocus?: boolean;
    required?: boolean;
    minLength?: number;
    name: string;
}) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="relative">
            <input
                type={visible ? 'text' : 'password'}
                autoComplete={autoComplete}
                autoFocus={autoFocus}
                required={required}
                minLength={minLength}
                className={`field pr-11 ${invalid ? 'field-error' : ''}`}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
            />
            <button
                type="button"
                onClick={() => setVisible((shown) => !shown)}
                aria-label={visible ? `Hide ${name}` : `Show ${name}`}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-neutral-500 hover:text-ink"
            >
                {visible ? (
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 1-4.243-4.243" />
                    </svg>
                ) : (
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    </svg>
                )}
            </button>
        </div>
    );
}

export default function CustomerAuth({ mode, site }: Props) {
    const isRegister = mode === 'register';
    const form = useForm<Values>(initialValues(mode));

    useEffect(() => {
        form.setData(initialValues(mode));
        form.clearErrors();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mode]);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.clearErrors();

        if (isRegister && form.data.password !== form.data.password_confirmation) {
            form.setError('password_confirmation', 'The password confirmation does not match.');
            return;
        }

        form.post(isRegister ? '/register' : '/login', { preserveScroll: true });
    };

    return (
        <CustomerAuthLayout
            title={isRegister ? 'Create your account.' : 'Welcome back.'}
            eyebrow={isRegister ? `Join ${site.site_name || 'SIRFAN TRADERS'}` : 'Sign in to your account'}
            subtitle={
                isRegister
                    ? 'Save your details, track orders and check out faster next time.'
                    : 'Sign in to view your orders and keep your delivery details ready.'
            }
        >
            <div className="mb-8 grid grid-cols-2 border border-line p-1 text-center text-[11px] font-semibold tracking-[0.14em] uppercase">
                <Link
                    href="/login"
                    className={`py-2.5 transition-colors ${!isRegister ? 'bg-ink text-white' : 'text-neutral-500 hover:text-ink'}`}
                >
                    Sign in
                </Link>
                <Link
                    href="/register"
                    className={`py-2.5 transition-colors ${isRegister ? 'bg-ink text-white' : 'text-neutral-500 hover:text-ink'}`}
                >
                    Register
                </Link>
            </div>

            <form onSubmit={submit} className="space-y-5">
                {isRegister && (
                    <>
                        <Field label="Full name" error={form.errors.name}>
                            <input
                                autoFocus
                                required
                                maxLength={100}
                                className={`field ${form.errors.name ? 'field-error' : ''}`}
                                value={form.data.name}
                                onChange={(event) => form.setData('name', event.target.value)}
                                placeholder="Your name"
                            />
                        </Field>
                        <Field label="Phone (optional)">
                            <input
                                className="field"
                                value={form.data.phone}
                                onChange={(event) => form.setData('phone', event.target.value)}
                                placeholder="+92 300 1234567"
                            />
                        </Field>
                    </>
                )}

                <Field label="Email address" error={form.errors.email}>
                    <input
                        type="email"
                        autoComplete="email"
                        autoFocus={!isRegister}
                        required
                        maxLength={150}
                        className={`field ${form.errors.email ? 'field-error' : ''}`}
                        value={form.data.email}
                        onChange={(event) => form.setData('email', event.target.value)}
                        placeholder="you@example.com"
                    />
                </Field>

                <Field label="Password" error={form.errors.password}>
                    <PasswordInput
                        name="password"
                        value={form.data.password}
                        onChange={(value) => form.setData('password', value)}
                        autoComplete={isRegister ? 'new-password' : 'current-password'}
                        invalid={!! form.errors.password}
                        required
                        minLength={isRegister ? 8 : undefined}
                        placeholder={isRegister ? 'At least 8 characters' : '••••••••'}
                    />
                </Field>

                {isRegister && (
                    <Field label="Confirm password" error={form.errors.password_confirmation}>
                        <PasswordInput
                            name="confirmation"
                            value={form.data.password_confirmation}
                            onChange={(value) => form.setData('password_confirmation', value)}
                            autoComplete="new-password"
                            invalid={!! form.errors.password_confirmation}
                            required
                            minLength={8}
                            placeholder="Repeat your password"
                        />
                    </Field>
                )}

                {!isRegister && (
                    <div className="flex items-center justify-between gap-4">
                        <label className="flex cursor-pointer items-center gap-2 text-xs text-neutral-600">
                            <input
                                type="checkbox"
                                checked={form.data.remember}
                                onChange={(event) => form.setData('remember', event.target.checked)}
                                className="accent-black"
                            />
                            Remember me
                        </label>
                        <Link href="/forgot-password" className="text-[11px] font-semibold tracking-wider uppercase link-underline">
                            Forgot password?
                        </Link>
                    </div>
                )}

                <button type="submit" disabled={form.processing} className="btn btn-dark w-full disabled:opacity-50">
                    {form.processing
                        ? isRegister ? 'Creating account...' : 'Signing in...'
                        : isRegister ? 'Create account' : 'Sign in'}
                </button>
            </form>

            <p className="mt-7 text-center text-xs leading-6 text-neutral-500">
                {isRegister ? (
                    <>
                        Already have an account?{' '}
                        <Link href="/login" className="font-semibold text-ink link-underline">Sign in</Link>
                    </>
                ) : (
                    <>
                        New to {site.site_name || 'us'}?{' '}
                        <Link href="/register" className="font-semibold text-ink link-underline">Create an account</Link>
                    </>
                )}
            </p>
        </CustomerAuthLayout>
    );
}
