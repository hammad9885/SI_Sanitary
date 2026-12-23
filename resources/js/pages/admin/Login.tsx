import { Head, useForm } from '@inertiajs/react';
import SiteLogo from '@/components/SiteLogo';
import { Field } from '@/components/Ui';
import type { SharedProps } from '@/types';

export default function AdminLogin({ flash }: SharedProps) {
    const form = useForm({ email: '', password: '', remember: false });

    return (
        <>
            <Head title="Admin login" />
            <div className="grid min-h-screen lg:grid-cols-2">
                <div className="hidden flex-col justify-between bg-ink p-12 text-white lg:flex xl:p-16">
                    <div><SiteLogo dark compact /></div>
                    <div>
                        <p className="eyebrow mb-6 text-white/40">Private area</p>
                        <h1 className="display-title max-w-lg text-5xl xl:text-6xl">Everything on your site, in one place.</h1>
                        <p className="mt-6 max-w-md text-sm leading-7 text-white/50">
                            Manage menus, products, orders, pages and every piece of content from this dashboard.
                        </p>
                    </div>
                    <p className="text-[11px] tracking-wider text-white/30 uppercase">Authorised access only</p>
                </div>

                <div className="flex items-center justify-center bg-white px-6 py-12">
                    <div className="w-full max-w-md">
                        <div className="mb-10">
                            <div className="lg:hidden"><SiteLogo compact /></div>
                            <p className="eyebrow mt-6 mb-3 text-neutral-400">Admin panel</p>
                            <h2 className="display-title text-3xl">Welcome back.</h2>
                            <p className="mt-2 text-sm text-neutral-500">Sign in to manage your store.</p>
                        </div>

                        {flash.error && <p className="mb-5 bg-red-50 p-3 text-xs text-red-700">{flash.error}</p>}

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.post('/AuthAdmin/Login');
                            }}
                            className="space-y-5"
                        >
                            <Field label="Email address" error={form.errors.email}>
                                <input
                                    type="email"
                                    autoFocus
                                    required
                                    maxLength={150}
                                    className={`field ${form.errors.email ? 'field-error' : ''}`}
                                    value={form.data.email}
                                    onChange={(event) => form.setData('email', event.target.value)}
                                    placeholder="admin@example.com"
                                />
                            </Field>
                            <Field label="Password" error={form.errors.password}>
                                <input
                                    type="password"
                                    required
                                    className={`field ${form.errors.password ? 'field-error' : ''}`}
                                    value={form.data.password}
                                    onChange={(event) => form.setData('password', event.target.value)}
                                    placeholder="••••••••"
                                />
                            </Field>
                            <label className="flex items-center gap-2 text-xs text-neutral-600">
                                <input type="checkbox" checked={form.data.remember} onChange={(event) => form.setData('remember', event.target.checked)} className="accent-black" />
                                Remember me
                            </label>
                            <button type="submit" disabled={form.processing} className="btn btn-dark w-full disabled:opacity-50">
                                {form.processing ? 'Signing in...' : 'Sign in'}
                            </button>
                        </form>

                        <p className="mt-8 text-center text-[11px] text-neutral-400">
                            This page is only accessible at <span className="font-semibold text-neutral-600">/AuthAdmin/Login</span>
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
