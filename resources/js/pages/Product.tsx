import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import PublicLayout from '@/components/PublicLayout';
import { Price, ProductCard } from '@/components/Ui';
import { addToCart, formatMoney } from '@/lib/cart';
import type { Product, SharedProps } from '@/types';

type Props = SharedProps & { product: Product; related: Product[] };

export default function ProductPage({ product, related, site }: Props) {
    const [quantity, setQuantity] = useState(1);
    const [image, setImage] = useState(product.image_url);
    const [added, setAdded] = useState(false);
    const [tab, setTab] = useState<'description' | 'specs' | 'shipping'>('description');

    useEffect(() => setImage(product.image_url), [product.id, product.image_url]);

    useEffect(() => {
        if (!added) return;
        const timer = window.setTimeout(() => setAdded(false), 2000);
        return () => window.clearTimeout(timer);
    }, [added]);

    const gallery = product.gallery_urls.length > 0 ? product.gallery_urls : [product.image_url];
    const discount = product.compare_price && Number(product.compare_price) > Number(product.price)
        ? Math.round((1 - Number(product.price) / Number(product.compare_price)) * 100)
        : 0;

    return (
        <PublicLayout>
            <Head title={product.name} />

            <div className="container-site py-8">
                <div className="mb-8 flex flex-wrap items-center gap-2 text-[11px] tracking-wide text-neutral-400 uppercase">
                    <Link href="/" className="hover:text-ink">Home</Link>
                    <span>/</span>
                    <Link href="/shop" className="hover:text-ink">Shop</Link>
                    {product.category && (
                        <>
                            <span>/</span>
                            <Link href={`/category/${product.category.slug}`} className="hover:text-ink">{product.category.name}</Link>
                        </>
                    )}
                    <span>/</span>
                    <span className="text-ink">{product.name}</span>
                </div>

                <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
                    <div>
                        <div className="card-image relative aspect-[4/5] border border-line">
                            <img src={image} alt={product.name} className="h-full w-full object-cover" />
                            {discount > 0 && <span className="absolute top-4 left-4 bg-ink px-3 py-1.5 text-[10px] font-semibold tracking-widest text-white">-{discount}%</span>}
                        </div>
                        {gallery.length > 1 && (
                            <div className="mt-3 flex gap-3">
                                {gallery.map((src, index) => (
                                    <button
                                        key={`${src}-${index}`}
                                        type="button"
                                        onClick={() => setImage(src)}
                                        className={`h-20 w-20 border p-1 ${image === src ? 'border-ink' : 'border-line hover:border-neutral-400'}`}
                                    >
                                        <img src={src} alt="" className="h-full w-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="lg:pt-6">
                        {product.category && <p className="eyebrow mb-4 text-neutral-400">{product.category.name}</p>}
                        <h1 className="display-title text-4xl md:text-5xl">{product.name}</h1>
                        <div className="mt-5 text-xl"><Price value={product.price} compare={product.compare_price} /></div>
                        {product.sku && <p className="mt-2 text-[11px] tracking-wider text-neutral-400 uppercase">SKU: {product.sku}</p>}
                        {product.short_description && <p className="mt-6 max-w-lg text-sm leading-7 text-neutral-600">{product.short_description}</p>}

                        <div className="mt-8 flex flex-wrap items-center gap-4 border-y border-line py-6">
                            <div className="flex items-center border border-line">
                                <button type="button" className="px-4 py-3 text-lg" onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity">−</button>
                                <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                                <button type="button" className="px-4 py-3 text-lg" onClick={() => setQuantity(Math.min(product.stock || 1, quantity + 1))} aria-label="Increase quantity">+</button>
                            </div>
                            <button
                                type="button"
                                disabled={product.stock <= 0}
                                onClick={() => {
                                    addToCart(product, quantity);
                                    setAdded(true);
                                }}
                                className="btn btn-dark flex-1 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {added ? 'Added to cart' : product.stock > 0 ? 'Add to cart' : 'Out of stock'}
                            </button>
                            <Link href="/cart" className="btn btn-outline">View cart</Link>
                        </div>

                        <ul className="mt-5 space-y-2 text-xs text-neutral-500">
                            <li>• {product.stock > 0 ? `${product.stock} pieces available` : 'Currently unavailable'}</li>
                            <li>• Free delivery on orders above {site.currency} {Number(site.free_shipping_threshold || 0).toLocaleString('en-PK')}</li>
                            <li>• 7-day easy returns on unused items</li>
                        </ul>

                        <div className="mt-10">
                            <div className="flex gap-6 border-b border-line">
                                {([
                                    ['description', 'Description'],
                                    ['specs', 'Specifications'],
                                    ['shipping', 'Shipping'],
                                ] as const).map(([key, label]) => (
                                    <button
                                        key={key}
                                        type="button"
                                        onClick={() => setTab(key)}
                                        className={`border-b-2 pb-3 text-xs font-semibold tracking-wider uppercase ${tab === key ? 'border-ink text-ink' : 'border-transparent text-neutral-400'}`}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                            <div className="pt-6 text-sm leading-7 text-neutral-600">
                                {tab === 'description' && (
                                    product.description ? <div className="prose-site" dangerouslySetInnerHTML={{ __html: product.description }} /> : <p>{product.short_description}</p>
                                )}
                                {tab === 'specs' && (
                                    product.specs && Object.keys(product.specs).length > 0 ? (
                                        <dl className="divide-y divide-line">
                                            {Object.entries(product.specs).map(([key, value]) => (
                                                <div key={key} className="flex justify-between gap-6 py-2.5">
                                                    <dt className="text-neutral-400">{key}</dt>
                                                    <dd className="font-medium text-ink">{value}</dd>
                                                </div>
                                            ))}
                                        </dl>
                                    ) : <p>No specifications listed yet.</p>
                                )}
                                {tab === 'shipping' && (
                                    <p>
                                        Dispatched within 1–2 working days. Standard delivery takes 3–6 working days across Pakistan.
                                        Shipping is {formatMoney(site.shipping_fee || 350, site.currency || 'PKR')}, free on orders above{' '}
                                        {formatMoney(site.free_shipping_threshold || 25000, site.currency || 'PKR')}.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="mt-10 border border-line p-5">
                            <p className="eyebrow mb-2 text-neutral-400">Need help choosing?</p>
                            <p className="text-sm text-neutral-600">Our team can help you match finishes and sizes to your space.</p>
                            <button type="button" onClick={() => router.get('/contact')} className="mt-4 text-xs font-semibold tracking-wider uppercase link-underline">Contact us →</button>
                        </div>
                    </div>
                </div>
            </div>

            {related.length > 0 && (
                <section className="border-t border-line bg-smoke">
                    <div className="container-site py-20">
                        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                            <h2 className="display-title text-3xl md:text-4xl">You may also like</h2>
                            <Link href="/shop" className="text-xs font-semibold tracking-wider uppercase link-underline">View all</Link>
                        </div>
                        <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
                            {related.map((item) => <ProductCard key={item.id} product={item} />)}
                        </div>
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
