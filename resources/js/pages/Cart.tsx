import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/components/PublicLayout';
import { formatMoney, useCart } from '@/lib/cart';
import type { SharedProps } from '@/types';

export default function Cart({ site }: SharedProps) {
    const { lines, count, subtotal, setQuantity, remove } = useCart();
    const currency = site.currency || 'PKR';
    const threshold = Number(site.free_shipping_threshold || 25000);
    const shipping = lines.length === 0 || subtotal >= threshold ? 0 : Number(site.shipping_fee || 350);

    return (
        <PublicLayout>
            <Head title="Your cart" />
            <div className="container-site py-12 md:py-16">
                <p className="eyebrow mb-4 text-neutral-400">Your selection</p>
                <h1 className="display-title text-4xl md:text-5xl">Cart <span className="text-neutral-300">({count})</span></h1>

                {lines.length === 0 ? (
                    <div className="mt-12 border border-dashed border-line px-6 py-24 text-center">
                        <p className="text-xl font-semibold">Your cart is empty.</p>
                        <p className="mt-2 text-sm text-neutral-500">Explore the collection and add something you love.</p>
                        <Link href="/shop" className="btn btn-dark mt-7">Shop products</Link>
                    </div>
                ) : (
                    <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_360px]">
                        <div className="border-t border-line">
                            {lines.map((line) => (
                                <div key={line.id} className="flex flex-col gap-5 border-b border-line py-6 sm:flex-row">
                                    <Link href={`/product/${line.slug}`} className="card-image h-32 w-32 shrink-0 border border-line">
                                        <img src={line.image} alt={line.name} />
                                    </Link>
                                    <div className="flex flex-1 flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                        <div>
                                            <Link href={`/product/${line.slug}`} className="text-sm font-semibold hover:underline">{line.name}</Link>
                                            <p className="mt-1 text-xs text-neutral-400">{formatMoney(line.price, currency)} each</p>
                                            <button type="button" onClick={() => remove(line.id)} className="mt-3 text-[11px] text-neutral-400 underline underline-offset-4 hover:text-ink">Remove</button>
                                        </div>
                                        <div className="flex items-center gap-6">
                                            <div className="flex items-center border border-line">
                                                <button type="button" className="px-3 py-2 text-sm" onClick={() => setQuantity(line.id, line.quantity - 1)} aria-label="Decrease">−</button>
                                                <span className="w-8 text-center text-sm">{line.quantity}</span>
                                                <button type="button" className="px-3 py-2 text-sm" onClick={() => setQuantity(line.id, line.quantity + 1)} aria-label="Increase">+</button>
                                            </div>
                                            <p className="w-28 text-right text-sm font-semibold">{formatMoney(line.price * line.quantity, currency)}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <aside className="h-fit border border-line bg-smoke p-6 lg:sticky lg:top-28">
                            <p className="eyebrow mb-6 text-neutral-500">Order summary</p>
                            <dl className="space-y-3 text-sm">
                                <div className="flex justify-between"><dt className="text-neutral-500">Subtotal</dt><dd>{formatMoney(subtotal, currency)}</dd></div>
                                <div className="flex justify-between"><dt className="text-neutral-500">Shipping</dt><dd>{shipping === 0 ? 'Free' : formatMoney(shipping, currency)}</dd></div>
                                <div className="mt-4 flex justify-between border-t border-line pt-4 text-base font-semibold"><dt>Total</dt><dd>{formatMoney(subtotal + shipping, currency)}</dd></div>
                            </dl>
                            {subtotal < threshold && (
                                <p className="mt-5 bg-white p-3 text-[11px] leading-5 text-neutral-500">
                                    Add {formatMoney(threshold - subtotal, currency)} more for free shipping.
                                </p>
                            )}
                            <Link href="/checkout" className="btn btn-dark mt-6 w-full">Proceed to checkout</Link>
                            <Link href="/shop" className="mt-4 block text-center text-xs tracking-wider uppercase link-underline">Continue shopping</Link>
                        </aside>
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}
