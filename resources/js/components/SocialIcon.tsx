export type SocialIconName =
    | 'instagram'
    | 'facebook'
    | 'whatsapp'
    | 'youtube'
    | 'x'
    | 'tiktok'
    | 'linkedin'
    | 'pinterest'
    | 'mail'
    | 'phone';

export const SOCIAL_ICON_OPTIONS: Array<{ value: SocialIconName; label: string }> = [
    { value: 'instagram', label: 'Instagram' },
    { value: 'facebook', label: 'Facebook' },
    { value: 'whatsapp', label: 'WhatsApp' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'x', label: 'X / Twitter' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'pinterest', label: 'Pinterest' },
    { value: 'mail', label: 'Email' },
    { value: 'phone', label: 'Phone' },
];

/** Monochrome social icons selected in the admin dashboard. */
export default function SocialIcon({
    name,
    className = 'h-5 w-5',
}: {
    name: string;
    className?: string;
}) {
    const common = {
        className,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.6,
        strokeLinecap: 'round' as const,
        strokeLinejoin: 'round' as const,
        'aria-hidden': true,
    };

    switch (name) {
        case 'facebook':
            return (
                <svg {...common}>
                    <path d="M15 3h-3a4 4 0 0 0-4 4v3H6v4h2v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h3V3Z" />
                </svg>
            );
        case 'whatsapp':
            return (
                <svg {...common} fill="currentColor" stroke="none">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.999-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
                </svg>
            );
        case 'youtube':
            return (
                <svg {...common}>
                    <rect x="2.5" y="5" width="19" height="14" rx="4" />
                    <path d="m10 9 5 3-5 3V9Z" fill="currentColor" stroke="none" />
                </svg>
            );
        case 'x':
            return (
                <svg {...common} fill="currentColor" stroke="none">
                    <path d="M18.9 3H22l-7 8 8.2 10h-6.4l-5-6.1L5.7 21H2.6l7.5-8.6L2 3h6.5l4.5 5.5L18.9 3Zm-1.1 16h1.8L7.3 4.9H5.4L17.8 19Z" />
                </svg>
            );
        case 'tiktok':
            return (
                <svg {...common}>
                    <path d="M14 3v11a3.5 3.5 0 1 1-2.5-3.4M14 3c.4 2.4 2 4 4.5 4.2" />
                </svg>
            );
        case 'linkedin':
            return (
                <svg {...common}>
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <path d="M8 10v7M8 7v.1M12 17v-4a2 2 0 0 1 4 0v4" />
                </svg>
            );
        case 'pinterest':
            return (
                <svg {...common}>
                    <circle cx="12" cy="12" r="9" />
                    <path d="m10 20 1.8-7.5M9.5 13.5c-.5-2 .3-4.5 2.7-4.5 2 0 2.8 1.4 2.4 3.2-.3 1.5-1.4 2.6-2.6 2.6-.7 0-1.2-.4-1.2-1" />
                </svg>
            );
        case 'mail':
            return (
                <svg {...common}>
                    <rect x="3" y="5" width="18" height="14" rx="1" />
                    <path d="m3 7 9 6 9-6" />
                </svg>
            );
        case 'phone':
            return (
                <svg {...common}>
                    <path d="M6 3h3l1.5 4-2 1.5a12 12 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2Z" />
                </svg>
            );
        case 'instagram':
        default:
            return (
                <svg {...common}>
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
                </svg>
            );
    }
}
