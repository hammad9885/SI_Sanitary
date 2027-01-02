import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';
import type { SharedProps } from '@/types';

type SidebarChild = [href: string, label: string];

type SidebarLink = {
    href: string;
    label: string;
    children?: SidebarChild[];
};

type SidebarGroup = {
    label: string;
    links: SidebarLink[];
};

const groups: SidebarGroup[] = [
    {
        label: 'Overview',
        links: [
            { href: '/AuthAdmin/dashboard', label: 'Dashboard' },
            { href: '/AuthAdmin/orders', label: 'Orders' },
            { href: '/AuthAdmin/inquiries', label: 'Messages' },
        ],
    },
    {
        label: 'Website',
        links: [
            {
                href: '/AuthAdmin/navigation',
                label: 'Menu & Navigation',
                children: [
                    ['/AuthAdmin/navigation', 'Menu & Navigation'],
                    ['/AuthAdmin/header', 'Header'],
                    ['/AuthAdmin/footer', 'Footer'],
                    ['/AuthAdmin/whatsapp', 'WhatsApp'],
                ],
            },
            { href: '/AuthAdmin/sliders', label: 'Hero Sliders' },
            { href: '/AuthAdmin/categories', label: 'Categories' },
            { href: '/AuthAdmin/products', label: 'Products' },
            {
                href: '/AuthAdmin/pages',
                label: 'Pages',
                children: [
                    ['/AuthAdmin/contact-page', 'Contact Page'],
                    ['/AuthAdmin/home', 'Home Page'],
                    ['/AuthAdmin/pages', 'All Pages'],
                ],
            },
            { href: '/AuthAdmin/settings', label: 'Site Settings' },
        ],
    },
    {
        label: 'Account',
        links: [
            { href: '/AuthAdmin/profile', label: 'Profile' },
        ],
    },
];

export default function AdminLayout({
    children,
    title,
    description,
    actions,
}: {
    children: ReactNode;
    title: string;
    description?: string;
    actions?: ReactNode;
}) {
    const page = usePage<SharedProps>();
    const { auth, flash, site } = page.props;
    const url = page.url;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [openMenu, setOpenMenu] = useState<string | null>(null);

    useEffect(() => setSidebarOpen(false), [url]);

    useEffect(() => {
        const activeParent = groups
            .flatMap((group) => group.links)
            .find((link) => link.children?.some(([href]) => href === url || (href !== '/AuthAdmin/dashboard' && url.startsWith(href))));

        if (activeParent?.children) {
            setOpenMenu(activeParent.href);
        }
    }, [url]);

    const isLinkActive = (href: string) => href === url || (href !== '/AuthAdmin/dashboard' && url.startsWith(href));

    return (
        <div className="admin-shell lg:flex">
            {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

            <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-ink text-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
                    <Link href="/" className="display-title text-xl tracking-[-0.07em]">{site.logo_text || site.site_name || 'SIRFAN TRADERS'}</Link>
                    <span className="border border-white/20 px-2 py-1 text-[9px] tracking-[0.18em] text-white/50 uppercase">Admin</span>
                </div>

                <nav className="flex-1 overflow-y-auto px-4 py-6">
                    {groups.map((group) => (
                        <div key={group.label} className="mb-7">
                            <p className="eyebrow mb-3 px-2 text-white/30">{group.label}</p>
                            <ul className="space-y-1">
                                {group.links.map((link) => {
                                    if (link.children) {
                                        const childActive = link.children.some(([href]) => isLinkActive(href));
                                        const open = openMenu === link.href;

                                        return (
                                            <li key={link.href}>
                                                <button
                                                    type="button"
                                                    onClick={() => setOpenMenu(open ? null : link.href)}
                                                    aria-expanded={open}
                                                    className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-[13px] transition-colors ${childActive ? 'text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'}`}
                                                >
                                                    <span>{link.label}</span>
                                                    <svg className={`h-3 w-3 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} viewBox="0 0 12 12" fill="none" aria-hidden="true">
                                                        <path d="m2 4 4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                                                    </svg>
                                                </button>
                                                {open && (
                                                    <ul className="mt-1 ml-3 space-y-1 border-l border-white/10 pl-2">
                                                        {link.children.map(([href, label]) => {
                                                            const active = isLinkActive(href);
                                                            return (
                                                                <li key={href}>
                                                                    <Link
                                                                        href={href}
                                                                        className={`block px-3 py-2 text-[12px] transition-colors ${active ? 'bg-white text-ink' : 'text-white/55 hover:bg-white/10 hover:text-white'}`}
                                                                    >
                                                                        {label}
                                                                    </Link>
                                                                </li>
                                                            );
                                                        })}
                                                    </ul>
                                                )}
                                            </li>
                                        );
                                    }

                                    const active = isLinkActive(link.href);
                                    return (
                                        <li key={link.href}>
                                            <Link
                                                href={link.href}
                                                className={`block px-3 py-2.5 text-[13px] transition-colors ${active ? 'bg-white text-ink' : 'text-white/60 hover:bg-white/10 hover:text-white'}`}
                                            >
                                                {link.label}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </nav>

                <div className="border-t border-white/10 p-4">
                    <div className="mb-3 flex items-center gap-3 px-2">
                        <div className="flex h-8 w-8 items-center justify-center bg-white/10 text-xs font-semibold">
                            {(auth.user?.name || 'A').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <p className="truncate text-xs font-medium">{auth.user?.name}</p>
                            <p className="truncate text-[10px] text-white/40">{auth.user?.email}</p>
                        </div>
                    </div>
                    <button type="button" onClick={() => router.post('/AuthAdmin/logout')} className="w-full border border-white/20 px-3 py-2 text-[11px] tracking-wider uppercase text-white/60 hover:border-white hover:text-white">
                        Log out
                    </button>
                </div>
            </aside>

            <div className="min-w-0 flex-1">
                <header className="flex h-16 items-center justify-between border-b border-neutral-200 bg-white px-5 lg:px-9">
                    <button type="button" onClick={() => setSidebarOpen(true)} className="text-xl lg:hidden" aria-label="Open menu">☰</button>
                    <div className="hidden text-[11px] tracking-wider text-neutral-400 uppercase lg:block">Administration / {title}</div>
                    <Link href="/" target="_blank" className="text-[11px] font-semibold tracking-wider uppercase link-underline">View website ↗</Link>
                </header>

                <div className="px-5 py-8 lg:px-9 lg:py-10">
                    {(flash.success || flash.error) && (
                        <div className={`mb-6 border px-4 py-3 text-xs ${flash.error ? 'border-red-200 bg-red-50 text-red-800' : 'border-neutral-800 bg-ink text-white'}`}>
                            {flash.success || flash.error}
                        </div>
                    )}

                    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h1 className="display-title text-3xl md:text-4xl">{title}</h1>
                            {description && <p className="mt-2 text-sm text-neutral-500">{description}</p>}
                        </div>
                        {actions}
                    </div>

                    {children}
                </div>
            </div>
        </div>
    );
}
