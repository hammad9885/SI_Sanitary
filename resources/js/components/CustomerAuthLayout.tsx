import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import SiteLogo from '@/components/SiteLogo';
import type { SharedProps } from '@/types';

export default function CustomerAuthLayout({
    title,
    eyebrow,
    subtitle,
    children,
}: {
    title: string;
    eyebrow?: string;
    subtitle?: string;
    children: ReactNode;
}) {
    const { flash } = usePage<SharedProps>().props;

    return (
        <>
            <Head title={title} />
            <div className="min-h-screen bg-white lg:grid lg:grid-cols-2">
                <div className="relative hidden flex-col justify-between overflow-hidden bg-ink p-12 text-white lg:flex xl:p-16">
                    <div
                        className="pointer-events-none absolute inset-0 opacity-[0.07]"
                        style={{
                            backgroundImage:
                                'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
                            backgroundSize: '64px 64px',
                        }}
                    />
                    <div className="relative z-10"><SiteLogo dark compact /></div>

                    <div className="relative z-10 max-w-lg">
                        <p className="eyebrow mb-6 text-white/45">{eyebrow || 'Customer account'}</p>
                        <h1 className="display-title text-5xl xl:text-6xl">{title}</h1>
                        <p className="mt-6 max-w-md text-sm leading-7 text-white/55">
                            {subtitle || 'A private space for your orders, details and delivery updates.'}
                        </p>
                    </div>

                    <div className="relative z-10 grid grid-cols-3 gap-5 border-t border-white/15 pt-8">
                        {[
                            ['01', 'Curated', 'Considered sanitary pieces'],
                            ['02', 'Secure', 'Your details stay private'],
                            ['03', 'Connected', 'Orders in one place'],
                        ].map(([number, label, text]) => (
                            <div key={number}>
                                <p className="eyebrow mb-2 text-white/30">{number}</p>
                                <p className="text-xs font-semibold">{label}</p>
                                <p className="mt-1 text-[11px] leading-5 text-white/40">{text}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex items-center justify-center px-6 py-12 sm:px-10">
                    <div className="w-full max-w-md">
                        <Link href="/" className="inline-flex lg:hidden" aria-label="Home">
                            <SiteLogo compact />
                        </Link>

                        <div className="mb-9 mt-10 lg:mt-0">
                            <p className="eyebrow mb-3 text-neutral-400">{eyebrow || 'Customer account'}</p>
                            <h2 className="display-title text-3xl">{title}</h2>
                            {subtitle && <p className="mt-3 text-sm leading-7 text-neutral-500">{subtitle}</p>}
                        </div>

                        {(flash.success || flash.error || flash.status) && (
                            <div
                                className={`mb-6 border px-4 py-3 text-xs leading-5 ${
                                    flash.error
                                        ? 'border-red-200 bg-red-50 text-red-800'
                                        : 'border-neutral-800 bg-ink text-white'
                                }`}
                            >
                                {flash.error || flash.success || flash.status}
                            </div>
                        )}

                        {children}

                        <div className="mt-10 flex items-center gap-4 border-t border-line pt-6 text-[10px] tracking-[0.16em] text-neutral-400 uppercase">
                            <span className="flex h-7 w-7 items-center justify-center border border-neutral-300 text-ink">✓</span>
                            <span>Secured customer area</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
