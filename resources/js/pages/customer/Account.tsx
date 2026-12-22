import { Head, Link, router, useForm } from '@inertiajs/react';
import PublicLayout from '@/components/PublicLayout';
import { Field, StatusPill } from '@/components/Ui';
import { formatMoney } from '@/lib/cart';
import type { Customer, SharedProps } from '@/types';

type AccountOrder = {
    id: number;
    order_number: string;
    total: string;
    status: string;
    created_at: string;
};

type Props = SharedProps & { customer: Customer; orders: AccountOrder[] };

export default function Account({ customer, orders, site, flash }: Props) {
    const form = useForm({
        name: customer.name,
        email: customer.email,
        phone: customer.phone || '',
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    return (
        <PublicLayout>
            <Head title="My account" />

            <div className="border-b border-line bg-smoke">
                <div className="container-site py-12 md:py-16">
                    <p className="eyebrow mb-4 text-neutral-400">Customer area</p>
                    <div className="flex flex-wrap items-end justify-between gap-6">
                        <div>
                            <h1 className="display-title text-4xl md:text-5xl">Hello, {customer.name.split(' ')[0]}.</h1>
                            <p className="mt-3 text-sm text-neutral-500">Manage your details and review recent orders.</p>
                        </div>
                        <button type="button" onClick={() => router.post('/logout')} className="btn btn-outline btn-sm">
                            Sign out
                        </button>
                    </div>
                </div>
            </div>

            <div className="container-site py-12 md:py-16">
                {flash.success && <p className="mb-7 bg-ink px-4 py-3 text-xs text-white">{flash.success}</p>}

                <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
                    <section className="admin-card p-6 md:p-8">
                        <div className="mb-6 border-b border-line pb-5">
                            <h2 className="text-sm font-semibold tracking-wider uppercase">Account details</h2>
                            <p className="mt-1 text-xs text-neutral-500">Keep this information current for smoother deliveries.</p>
                        </div>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.clearErrors();

                                if (form.data.password !== form.data.password_confirmation) {
                                    form.setError('password_confirmation', 'The password confirmation does not match.');
                                    return;
                                }

                                form.put('/account', {
                                    preserveScroll: true,
                                    onSuccess: () => {
                                        form.setData('current_password', '');
                                        form.setData('password', '');
                                        form.setData('password_confirmation', '');
                                    },
                                });
                            }}
                            className="space-y-5"
                        >
                            <Field label="Full name" error={form.errors.name}>
                                <input required maxLength={100} className="field" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                            </Field>
                            <Field label="Email" error={form.errors.email}>
                                <input type="email" required maxLength={150} className="field" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                            </Field>
                            <Field label="Phone">
                                <input className="field" value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} placeholder="+92 300 1234567" />
                            </Field>

                            <div className="border-t border-line pt-5">
                                <p className="eyebrow mb-4 text-neutral-400">Change password (optional)</p>
                                <div className="grid gap-5 md:grid-cols-2">
                                    <Field label="Current password" error={form.errors.current_password}>
                                        <input type="password" className="field" value={form.data.current_password} onChange={(e) => form.setData('current_password', e.target.value)} />
                                    </Field>
                                    <Field label="New password" error={form.errors.password}>
                                        <input type="password" minLength={8} className="field" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} />
                                    </Field>
                                    <Field label="Confirm password">
                                        <input type="password" minLength={8} className="field" value={form.data.password_confirmation} onChange={(e) => form.setData('password_confirmation', e.target.value)} />
                                    </Field>
                                </div>
                            </div>

                            <button type="submit" disabled={form.processing} className="btn btn-dark btn-sm disabled:opacity-50">
                                {form.processing ? 'Saving...' : 'Save details'}
                            </button>
                        </form>
                    </section>

                    <section className="admin-card">
                        <div className="flex items-center justify-between border-b border-line px-6 py-5 md:px-8">
                            <div>
                                <h2 className="text-sm font-semibold tracking-wider uppercase">Recent orders</h2>
                                <p className="mt-1 text-xs text-neutral-500">{orders.length} order{orders.length === 1 ? '' : 's'} linked to this email.</p>
                            </div>
                            <Link href="/shop" className="text-[10px] font-semibold tracking-wider uppercase link-underline">Shop</Link>
                        </div>

                        {orders.length === 0 ? (
                            <div className="px-6 py-16 text-center md:px-8">
                                <p className="text-sm font-semibold">No orders yet.</p>
                                <p className="mt-2 text-xs text-neutral-500">Orders placed with {customer.email} will appear here.</p>
                                <Link href="/shop" className="btn btn-dark btn-sm mt-6">Browse products</Link>
                            </div>
                        ) : (
                            <div className="divide-y divide-neutral-100">
                                {orders.map((order) => (
                                    <div key={order.id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 md:px-8">
                                        <div>
                                            <p className="text-sm font-semibold">{order.order_number}</p>
                                            <p className="mt-1 text-[11px] text-neutral-400">
                                                {new Date(order.created_at).toLocaleDateString('en-GB')}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-5">
                                            <span className="text-sm font-semibold">{formatMoney(order.total, site.currency || 'PKR')}</span>
                                            <StatusPill status={order.status} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </PublicLayout>
    );
}
