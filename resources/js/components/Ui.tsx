import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';
import { addToCart, formatMoney } from '@/lib/cart';
import type { Paginated, Product, SharedProps } from '@/types';

export function Price({ value, compare, className = '' }: { value: string | number; compare?: string | null; className?: string }) {
    const { site } = usePage<SharedProps>().props;
    const currency = site.currency || 'PKR';

    return (
        <span className={`inline-flex items-baseline gap-2 ${className}`}>
            <span className="font-semibold">{formatMoney(value, currency)}</span>
            {compare && Number(compare) > Number(value) && (
                <span className="text-xs text-neutral-400 line-through">{formatMoney(compare, currency)}</span>
            )}
        </span>
    );
}

export function SectionHeading({
    eyebrow,
    title,
    description,
    center = false,
    light = false,
}: {
    eyebrow?: string;
    title: string;
    description?: string;
    center?: boolean;
    light?: boolean;
}) {
    return (
        <div className={`${center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} mb-10`}>
            {eyebrow && <p className={`eyebrow mb-4 ${light ? 'text-white/50' : 'text-neutral-500'}`}>{eyebrow}</p>}
            <h2 className={`display-title text-3xl md:text-5xl ${light ? 'text-white' : ''}`}>{title}</h2>
            {description && <p className={`mt-4 text-sm leading-7 ${light ? 'text-white/60' : 'text-neutral-600'}`}>{description}</p>}
        </div>
    );
}

export function ProductCard({ product }: { product: Product }) {
    const [added, setAdded] = useState(false);

    useEffect(() => {
        if (!added) return;
        const timer = window.setTimeout(() => setAdded(false), 1600);
        return () => window.clearTimeout(timer);
    }, [added]);

    const soldOut = product.stock <= 0;

    return (
        <article className="group">
            <div className="card-image relative aspect-[4/5] border border-line">
                <Link href={`/product/${product.slug}`} aria-label={product.name} className="absolute inset-0 z-0">
                    <img src={product.image_url} alt={product.name} loading="lazy" />
                </Link>
                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between p-3">
                    {product.is_featured && <span className="bg-ink px-2 py-1 text-[9px] font-semibold tracking-[0.18em] text-white uppercase">Featured</span>}
                    {product.compare_price && Number(product.compare_price) > Number(product.price) && (
                        <span className="ml-auto bg-white px-2 py-1 text-[9px] font-semibold tracking-[0.18em] text-ink uppercase">Sale</span>
                    )}
                </div>
                <button
                    type="button"
                    disabled={soldOut}
                    onClick={() => {
                        addToCart(product);
                        setAdded(true);
                    }}
                    className="absolute inset-x-3 bottom-3 z-10 border border-ink bg-white/95 py-2.5 text-[10px] font-semibold tracking-[0.18em] uppercase opacity-0 transition-opacity duration-200 hover:bg-ink hover:text-white group-hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-40 md:translate-y-1 md:group-hover:translate-y-0"
                >
                    {soldOut ? 'Out of stock' : added ? 'Added to cart' : 'Quick add'}
                </button>
            </div>
            <div className="pt-4">
                {product.category && <p className="eyebrow mb-1.5 text-neutral-400">{product.category.name}</p>}
                <Link href={`/product/${product.slug}`} className="text-sm font-semibold tracking-tight hover:underline">
                    {product.name}
                </Link>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-sm">
                    <Price value={product.price} compare={product.compare_price} />
                </div>
            </div>
        </article>
    );
}

export function Pagination({ links }: { links: Paginated<unknown>['links'] }) {
    if (links.length <= 3) return null;

    return (
        <nav className="mt-12 flex flex-wrap justify-center gap-1.5">
            {links.map((link, index) => {
                const label = link.label.replace('&laquo;', '«').replace('&raquo;', '»');
                if (!link.url) {
                    return (
                        <span key={index} className="pagination-link text-neutral-300" dangerouslySetInnerHTML={{ __html: label }} />
                    );
                }
                return (
                    <Link key={index} href={link.url} className="pagination-link hover:bg-ink hover:text-white" aria-current={link.active ? 'page' : undefined}>
                        <span dangerouslySetInnerHTML={{ __html: label }} />
                    </Link>
                );
            })}
        </nav>
    );
}

export function Modal({
    open,
    onClose,
    title,
    children,
    wide = false,
}: {
    open: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    wide?: boolean;
}) {
    useEffect(() => {
        if (!open) return;
        const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        return () => {
            window.removeEventListener('keydown', onKey);
            document.body.style.overflow = '';
        };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/50 p-4 py-10" onMouseDown={onClose}>
            <div
                className={`w-full ${wide ? 'max-w-4xl' : 'max-w-2xl'} border border-neutral-800 bg-white shadow-2xl`}
                onMouseDown={(event) => event.stopPropagation()}
            >
                <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
                    <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
                    <button type="button" onClick={onClose} className="text-xl leading-none text-neutral-500 hover:text-ink" aria-label="Close">
                        ×
                    </button>
                </div>
                <div className="max-h-[75vh] overflow-y-auto px-6 py-5">{children}</div>
            </div>
        </div>
    );
}

export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
    return (
        <label className="block">
            <span className="field-label">{label}</span>
            {children}
            {hint && <span className="mt-1 block text-[11px] text-neutral-400">{hint}</span>}
            {error && <span className="mt-1 block text-[11px] text-red-600">{error}</span>}
        </label>
    );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
    return (
        <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium">
            <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
                className="h-4 w-4 accent-black"
            />
            {label}
        </label>
    );
}

export function StatusPill({ status }: { status: string }) {
    const styles: Record<string, string> = {
        pending: 'bg-amber-100 text-amber-900',
        processing: 'bg-blue-100 text-blue-900',
        shipped: 'bg-indigo-100 text-indigo-900',
        delivered: 'bg-green-100 text-green-900',
        cancelled: 'bg-red-100 text-red-900',
    };

    return (
        <span className={`inline-block px-2 py-1 text-[10px] font-semibold tracking-wider uppercase ${styles[status] || 'bg-neutral-200'}`}>
            {status}
        </span>
    );
}
