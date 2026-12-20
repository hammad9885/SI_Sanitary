import { Head, Link } from '@inertiajs/react';
import { useEffect } from 'react';
import PublicLayout from '@/components/PublicLayout';
import { clearCart, formatMoney } from '@/lib/cart';
import type { Order, SharedProps } from '@/types';

type Props = SharedProps & { order: Order };

export default function OrderSuccess({ order, site }: Props) {
    useEffect(() => clearCart(), []);
    const currency = site.currency || 'PKR';

    return (
        <PublicLayout>
            <Head title="Order confirmed" />
            <div className="container-site max-w-3xl py-16 md:py-24">
                <div className="border border-line p-8 md:p-12">
                    <div className="mb-7 flex h-12 w-12 items-center justify-center bg-ink text-xl text-white">✓</div>
                    <p className="eyebrow mb-4 text-neutral-400">Order confirmed</p>
                    <h1 className="display-title text-4xl md:text-5xl">Thank you, {order.customer_name.split(' ')[0]}.</h1>
                    <p className="mt-5 max-w-lg text-sm leading-7 text-neutral-600">
                        We’ve received your order and will contact you shortly to confirm delivery details.
                    </p>

                    <div className="mt-9 grid gap-4 border-y border-line py-6 text-sm sm:grid-cols-2">
                        <div><p className="eyebrow mb-1 text-neutral-400">Order number</p><p className="font-semibold">{order.order_number}</p></div>
                        <div><p className="eyebrow mb-1 text-neutral-400">Status</p><p className="font-semibold capitalize">{order.status}</p></div>
                        <div><p className="eyebrow mb-1 text-neutral-400">Delivery to</p><p>{order.address}, {order.city}</p></div>
                        <div><p className="eyebrow mb-1 text-neutral-400">Contact</p><p>{order.phone}</p></div>
                    </div>

                    <ul className="mt-6 space-y-3">
                        {order.items?.map((item) => (
                            <li key={item.id} className="flex justify-between gap-4 text-sm">
                                <span>{item.name} <span className="text-neutral-400">× {item.quantity}</span></span>
                                <span className="font-semibold">{formatMoney(Number(item.price) * item.quantity, currency)}</span>
                            </li>
                        ))}
                    </ul>

                    <div className="mt-6 flex justify-between border-t border-line pt-5 text-base font-semibold">
                        <span>Total</span><span>{formatMoney(order.total, currency)}</span>
                    </div>

                    <div className="mt-9 flex flex-wrap gap-3">
                        <Link href="/shop" className="btn btn-dark">Continue shopping</Link>
                        <Link href="/contact" className="btn btn-outline">Questions? Contact us</Link>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
