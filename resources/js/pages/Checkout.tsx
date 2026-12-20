import { Head, Link, useForm } from '@inertiajs/react';
import { useMemo, type FormEvent } from 'react';
import PublicLayout from '@/components/PublicLayout';
import { Field } from '@/components/Ui';
import { formatMoney, useCart } from '@/lib/cart';
import type { SharedProps } from '@/types';

type Props = SharedProps & { shippingFee: number; freeShipping: number };

export default function Checkout({ site, shippingFee, freeShipping }: Props) {
    const { lines, subtotal } = useCart();
    const currency = site.currency || 'PKR';
    const shipping = subtotal >= freeShipping || subtotal === 0 ? 0 : shippingFee;

    const form = useForm({
        customer_name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        postal_code: '',
        notes: '',
        items: [] as Array<{ id: number; quantity: number }>,
    });

    const items = useMemo(() => lines.map((line) => ({ id: line.id, quantity: line.quantity })), [lines]);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.setData('items', items);
        form.post('/checkout');
    };

    if (lines.length === 0) {
        return (
            <PublicLayout>
                <Head title="Checkout" />
                <div className="container-site py-24 text-center">
                    <h1 className="display-title text-4xl">Nothing to check out.</h1>
                    <p className="mt-3 text-sm text-neutral-500">Your cart is empty.</p>
                    <Link href="/shop" className="btn btn-dark mt-7">Browse products</Link>
                </div>
            </PublicLayout>
        );
    }

    return (
        <PublicLayout>
            <Head title="Checkout" />
            <div className="container-site py-12 md:py-16">
                <p className="eyebrow mb-4 text-neutral-400">Almost there</p>
                <h1 className="display-title text-4xl md:text-5xl">Checkout</h1>

                <form onSubmit={submit} className="mt-12 grid gap-10 lg:grid-cols-[1fr_380px]">
                    <div className="space-y-8">
                        <section>
                            <h2 className="mb-5 border-b border-line pb-3 text-sm font-semibold tracking-wider uppercase">Contact details</h2>
                            <div className="grid gap-5 md:grid-cols-2">
                                <Field label="Full name" error={form.errors.customer_name}>
                                    <input className="field" value={form.data.customer_name} onChange={(e) => form.setData('customer_name', e.target.value)} placeholder="Your name" />
                                </Field>
                                <Field label="Email" error={form.errors.email}>
                                    <input type="email" className="field" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} placeholder="you@example.com" />
                                </Field>
                                <Field label="Phone" error={form.errors.phone}>
                                    <input className="field" value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} placeholder="+92 300 1234567" />
                                </Field>
                                <Field label="City">
                                    <input className="field" value={form.data.city} onChange={(e) => form.setData('city', e.target.value)} placeholder="Lahore" />
                                </Field>
                            </div>
                        </section>

                        <section>
                            <h2 className="mb-5 border-b border-line pb-3 text-sm font-semibold tracking-wider uppercase">Delivery address</h2>
                            <div className="grid gap-5 md:grid-cols-2">
                                <div className="md:col-span-2">
                                    <Field label="Address" error={form.errors.address}>
                                        <textarea className="field min-h-24" value={form.data.address} onChange={(e) => form.setData('address', e.target.value)} placeholder="House no, street, area" />
                                    </Field>
                                </div>
                                <Field label="Postal code">
                                    <input className="field" value={form.data.postal_code} onChange={(e) => form.setData('postal_code', e.target.value)} placeholder="54000" />
                                </Field>
                                <Field label="Order notes (optional)">
                                    <input className="field" value={form.data.notes} onChange={(e) => form.setData('notes', e.target.value)} placeholder="Delivery instructions" />
                                </Field>
                            </div>
                        </section>

                        {form.errors.items && <p className="bg-red-50 p-3 text-xs text-red-700">{form.errors.items}</p>}
                    </div>

                    <aside className="h-fit border border-line bg-smoke p-6 lg:sticky lg:top-28">
                        <p className="eyebrow mb-6 text-neutral-500">Your order</p>
                        <ul className="space-y-4 border-b border-line pb-5">
                            {lines.map((line) => (
                                <li key={line.id} className="flex gap-3">
                                    <img src={line.image} alt="" className="h-14 w-14 border border-line object-cover" />
                                    <div className="flex-1">
                                        <p className="text-xs font-semibold">{line.name}</p>
                                        <p className="text-[11px] text-neutral-400">Qty {line.quantity}</p>
                                    </div>
                                    <p className="text-xs font-semibold">{formatMoney(line.price * line.quantity, currency)}</p>
                                </li>
                            ))}
                        </ul>
                        <dl className="space-y-3 py-5 text-sm">
                            <div className="flex justify-between"><dt className="text-neutral-500">Subtotal</dt><dd>{formatMoney(subtotal, currency)}</dd></div>
                            <div className="flex justify-between"><dt className="text-neutral-500">Shipping</dt><dd>{shipping === 0 ? 'Free' : formatMoney(shipping, currency)}</dd></div>
                            <div className="flex justify-between border-t border-line pt-4 text-base font-semibold"><dt>Total</dt><dd>{formatMoney(subtotal + shipping, currency)}</dd></div>
                        </dl>
                        <button type="submit" disabled={form.processing} className="btn btn-dark w-full disabled:opacity-50">
                            {form.processing ? 'Placing order...' : 'Place order'}
                        </button>
                        <p className="mt-4 text-center text-[11px] leading-5 text-neutral-400">
                            We’ll contact you to confirm delivery. No online payment required.
                        </p>
                    </aside>
                </form>
            </div>
        </PublicLayout>
    );
}
