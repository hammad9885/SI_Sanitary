import { usePage } from '@inertiajs/react';
import type { SharedProps } from '@/types';

/**
 * Renders the uploaded logo image when an admin has set one,
 * otherwise falls back to the existing text logo. Nothing else changes.
 */
export default function SiteLogo({
    dark = false,
    compact = false,
}: {
    dark?: boolean;
    compact?: boolean;
}) {
    const { site } = usePage<SharedProps>().props;
    const text = site.logo_text || site.site_name || 'SIRFAN TRADERS';
    const stored = site.logo_image || '';
    const src = !stored
        ? ''
        : stored.startsWith('/') || stored.startsWith('http')
          ? stored
          : `/storage/${stored}`;

    if (src) {
        return (
            <span className={`inline-flex items-center ${dark ? 'bg-white px-2 py-1' : ''}`}>
                <img
                    src={src}
                    alt={text}
                    className={`${compact ? 'h-8' : 'h-9'} w-auto max-w-[190px] object-contain`}
                />
            </span>
        );
    }

    return (
        <span className={`display-title ${compact ? 'text-2xl' : 'text-xl md:text-2xl'} tracking-[-0.08em]`}>
            {text}
        </span>
    );
}
