import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import SiteLogo from '@/components/SiteLogo';
import SocialIcon from '@/components/SocialIcon';
import { useCart } from '@/lib/cart';
import type { Customer, NavItem, SharedProps } from '@/types';

function NavLink({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
    const { url } = usePage();
    const active = item.href === '/' ? url === '/' : url.startsWith(item.href) && item.href !== '#';
    const external = item.href.startsWith('http');
    const classes = `nav-link ${active ? 'text-ink' : 'text-neutral-600 hover:text-ink'} ${onNavigate ? 'mobile-nav-link' : ''}`;

    if (external) {
        return (
            <a href={item.href} target={item.open_new_tab ? '_blank' : undefined} rel="noreferrer" className={classes} onClick={onNavigate}>
                {item.label}
            </a>
        );
    }

    return (
        <Link href={item.href} className={classes} onClick={onNavigate}>
            {item.label}
        </Link>
    );
}

function DesktopNav({ items }: { items: NavItem[] }) {
    return (
        <nav className="hidden items-center gap-7 lg:flex">
            {items.map((item) => (
                <div key={item.id} className="group relative">
                    <div className="flex items-center gap-1">
                        <NavLink item={item} />
                        {item.children.length > 0 && (
                            <svg className="h-3 w-3 text-neutral-400" viewBox="0 0 12 12" fill="none">
                                <path d="m2 4 4 4 4-4" stroke="currentColor" strokeWidth="1.4" />
                            </svg>
                        )}
                    </div>
                    {item.children.length > 0 && (
                        <div className="invisible absolute left-0 top-full z-50 w-60 translate-y-1 border border-line bg-white py-2 opacity-0 shadow-xl transition-all duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                            {item.children.map((child) => (
                                <div key={child.id} className="px-2">
                                    <NavLink item={child} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ))}
        </nav>
    );
}

function UserMenu({ customer }: { customer: Customer }) {
    const [open, setOpen] = useState(false);
    const wrapper = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (! open) {
            return;
        }

        const closeOnOutsideClick = (event: MouseEvent) => {
            if (wrapper.current && ! wrapper.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', closeOnOutsideClick);

        return () => document.removeEventListener('mousedown', closeOnOutsideClick);
    }, [open]);

    return (
        <div ref={wrapper} className="relative">
            <button
                type="button"
                onClick={() => setOpen((shown) => ! shown)}
                aria-label="Account menu"
                aria-expanded={open}
                className="p-1 text-ink"
            >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="12" cy="8" r="3.5" />
                    <path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" />
                </svg>
            </button>

            {open && (
                <div className="absolute right-0 top-full z-50 w-64 border border-line bg-white shadow-xl">
                    <div className="border-b border-line px-4 py-4">
                        <p className="truncate text-sm font-semibold text-ink">{customer.name}</p>
                        <p className="mt-1 truncate text-[11px] text-neutral-500">{customer.email}</p>
                    </div>
                    <div className="py-1">
                        <Link
                            href="/account"
                            onClick={() => setOpen(false)}
                            className="block px-4 py-2.5 text-[11px] font-semibold tracking-wider uppercase text-neutral-600 hover:bg-smoke hover:text-ink"
                        >
                            My account
                        </Link>
                        <button
                            type="button"
                            onClick={() => {
                                setOpen(false);
                                router.post('/logout');
                            }}
                            className="block w-full px-4 py-2.5 text-left text-[11px] font-semibold tracking-wider uppercase text-neutral-600 hover:bg-smoke hover:text-ink"
                        >
                            Sign out
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

function MobileNav({ items, onNavigate, customer, border, linkBorder }: { items: NavItem[]; onNavigate: () => void; customer: SharedProps['customer']; border: boolean; linkBorder: boolean }) {
    const [expanded, setExpanded] = useState<number | null>(null);

    return (
        <div className={`${border ? 'border-t border-line' : ''} px-5 py-4`}>
            {items.map((item) => (
                <div key={item.id} className={`${linkBorder ? 'mobile-nav-row border-b border-line/70' : ''} py-2`}>
                    <div className="flex items-center justify-between">
                        <NavLink item={item} onNavigate={onNavigate} />
                        {item.children.length > 0 && (
                            <button
                                type="button"
                                className="px-2 text-lg leading-none text-neutral-500"
                                onClick={() => setExpanded(expanded === item.id ? null : item.id)}
                                aria-label={`Toggle ${item.label} submenu`}
                            >
                                {expanded === item.id ? '−' : '+'}
                            </button>
                        )}
                    </div>
                    {expanded === item.id && (
                        <div className={`${linkBorder ? 'mobile-nav-children border-l border-line' : ''} mb-2 ml-4 pl-4`}>
                            {item.children.map((child) => (
                                <div key={child.id}>
                                    <NavLink item={child} onNavigate={onNavigate} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ))}
            <Link href={customer ? '/account' : '/login'} onClick={onNavigate} className="btn btn-outline mt-5 w-full">
                {customer ? 'My account' : 'Sign in / Register'}
            </Link>
            <Link href="/contact" onClick={onNavigate} className="btn btn-dark mt-2 w-full">
                Contact us
            </Link>
        </div>
    );
}

export default function PublicLayout({ children }: { children: ReactNode }) {
    const { site, navigation, categories, footerPages, customer } = usePage<SharedProps>().props;
    const { count } = useCart();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [query, setQuery] = useState('');

    const flag = (key: string, fallback: boolean) =>
        site[key] === undefined || site[key] === '' ? fallback : site[key] === '1';

    const topbarShow = flag('header_topbar_show', true);
    const headerSticky = flag('header_sticky', true);
    const headerBorder = flag('header_border', true);
    const headerLinkBorder = flag('header_link_border', true);
    const searchShow = flag('header_search_show', true);
    const accountShow = flag('header_account_show', true);
    const cartShow = flag('header_cart_show', true);
    const footerLinkBorder = flag('footer_link_border', false);
    const footerBottomBorder = flag('footer_bottom_border', true);
    const whatsappFloatShow = flag('whatsapp_float_show', true);

    const footerLinkClass = `hover:text-white ${footerLinkBorder ? 'footer-link' : ''}`;
    const extraIconShow = flag('header_extra_icon_show', false);
    const extraIcon = site.header_extra_icon || 'phone';
    const extraIconLink = site.header_extra_icon_link || (extraIcon === 'whatsapp' ? site.whatsapp : '');
    const extraIconLabel = site.header_extra_icon_label || 'Contact';

    return (
        <div className={`flex min-h-screen flex-col bg-white ${headerLinkBorder ? '' : 'no-header-link-border'} ${footerLinkBorder ? 'footer-link-border' : ''}`}>
            <Head>
                {site.meta_description ? <meta name="description" content={site.meta_description} head-key="site-description" /> : null}
                {site.meta_keywords ? <meta name="keywords" content={site.meta_keywords} head-key="site-keywords" /> : null}
            </Head>
            {topbarShow && (
                <div className="bg-ink py-2 text-center text-[10px] font-medium tracking-[0.22em] text-white/70 uppercase">
                    {site.tagline || 'Sanitary ware & bathroom fittings'}
                </div>
            )}

            <header className={`${headerSticky ? 'sticky top-0' : ''} z-50 ${headerBorder ? 'border-b border-line' : ''} bg-white/95 backdrop-blur`}>
                <div className="container-site flex h-[74px] items-center justify-between gap-6">
                    <Link href="/" aria-label="Home" className="inline-flex items-center">
                        <SiteLogo />
                    </Link>

                    <DesktopNav items={navigation} />

                    <div className="flex items-center gap-4">
                        {extraIconShow && extraIconLink && (
                            <a
                                href={extraIconLink}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={extraIconLabel}
                                title={extraIconLabel}
                                className="p-1 text-ink"
                            >
                                <SocialIcon name={extraIcon} className="h-5 w-5" />
                            </a>
                        )}
                        {searchShow && (
                            <button type="button" onClick={() => setSearchOpen((open) => !open)} aria-label="Search" className="p-1 text-ink">
                                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <circle cx="11" cy="11" r="7" />
                                    <path d="m20 20-3.5-3.5" />
                                </svg>
                            </button>
                        )}
                        {accountShow && (customer ? (
                            <UserMenu customer={customer} />
                        ) : (
                            <Link href="/login" aria-label="Account" className="p-1 text-ink">
                                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <circle cx="12" cy="8" r="3.5" />
                                    <path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" />
                                </svg>
                            </Link>
                        ))}
                        {cartShow && (
                            <Link href="/cart" aria-label="Cart" className="relative p-1 text-ink">
                                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <path d="M4 7h16l-1.5 13h-13L4 7Z" />
                                    <path d="M9 7V5a3 3 0 0 1 6 0v2" />
                                </svg>
                                {count > 0 && (
                                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center bg-ink px-1 text-[9px] font-bold text-white">
                                        {count}
                                    </span>
                                )}
                            </Link>
                        )}
                        <button
                            type="button"
                            onClick={() => setMobileOpen((open) => !open)}
                            aria-label="Menu"
                            className="p-1 text-ink lg:hidden"
                        >
                            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                {mobileOpen ? <path d="M5 5l14 14M19 5 5 19" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
                            </svg>
                        </button>
                    </div>
                </div>

                {searchOpen && (
                    <div className={`${headerBorder ? 'border-t border-line' : ''} bg-white px-5 py-4`}>
                        <form
                            className="container-site flex max-w-3xl gap-2"
                            onSubmit={(event) => {
                                event.preventDefault();
                                router.get('/shop', { q: query });
                                setSearchOpen(false);
                            }}
                        >
                            <input
                                autoFocus
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                placeholder="Search products, collections, SKU..."
                                className="field flex-1"
                            />
                            <button type="submit" className="btn btn-dark">Search</button>
                        </form>
                    </div>
                )}

                {mobileOpen && (
                    <div className="max-h-[70vh] overflow-y-auto bg-white lg:hidden">
                        <MobileNav items={navigation} customer={customer} border={headerBorder} linkBorder={headerLinkBorder} onNavigate={() => setMobileOpen(false)} />
                    </div>
                )}
            </header>

            <main className="flex-1">{children}</main>

            <footer className="mt-24 bg-ink text-white">
                <div className="container-site grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <SiteLogo dark compact />
                        <p className="mt-5 max-w-xs text-sm leading-7 text-white/50">{site.footer_about || site.tagline}</p>
                        <div className="mt-6 flex items-center gap-4">
                            {[
                                ['Instagram', site.instagram, site.instagram_icon || 'instagram'],
                                ['Facebook', site.facebook, site.facebook_icon || 'facebook'],
                                ['WhatsApp', site.whatsapp, site.whatsapp_icon || 'whatsapp'],
                                ['YouTube', site.youtube, site.youtube_icon || 'youtube'],
                            ].map(([label, href, icon]) =>
                                href ? (
                                    <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} title={label} className="text-white/60 transition hover:text-white">
                                        <SocialIcon name={icon} className="h-5 w-5" />
                                    </a>
                                ) : null,
                            )}
                        </div>
                    </div>

                    <div>
                        <p className="eyebrow mb-5 text-white/40">{site.footer_shop_heading || 'Shop'}</p>
                        <ul className="space-y-2.5 text-sm text-white/70">
                            <li><Link href="/shop" className={footerLinkClass}>{site.footer_all_products_label || 'All products'}</Link></li>
                            {categories.slice(0, 7).map((category) => (
                                <li key={category.id}>
                                    <Link href={`/category/${category.slug}`} className={footerLinkClass}>{category.name}</Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <p className="eyebrow mb-5 text-white/40">{site.footer_information_heading || 'Information'}</p>
                        <ul className="space-y-2.5 text-sm text-white/70">
                            {footerPages.map((page) => (
                                <li key={page.id}>
                                    <Link href={`/pages/${page.slug}`} className={footerLinkClass}>{page.title}</Link>
                                </li>
                            ))}
                            <li><Link href="/contact" className={footerLinkClass}>{site.footer_contact_link_label || 'Contact'}</Link></li>
                        </ul>
                    </div>

                    <div>
                        <p className="eyebrow mb-5 text-white/40">{site.footer_get_in_touch_heading || 'Get in touch'}</p>
                        <ul className="space-y-3 text-sm text-white/70">
                            {site.contact_address && <li>{site.contact_address}</li>}
                            {site.contact_phone && <li><a href={`tel:${site.contact_phone}`} className="hover:text-white">{site.contact_phone}</a></li>}
                            {site.contact_email && <li><a href={`mailto:${site.contact_email}`} className="hover:text-white">{site.contact_email}</a></li>}
                            {site.business_hours && <li className="text-white/40">{site.business_hours}</li>}
                        </ul>
                    </div>
                </div>
                <div className={`container-site flex flex-col gap-3 ${footerBottomBorder ? 'border-t border-white/15' : ''} py-6 text-[11px] text-white/40 md:flex-row md:items-center md:justify-between`}>
                    <p>© {new Date().getFullYear()} {site.site_name}. {site.footer_copyright_text || 'All rights reserved.'}</p>
                    <p>{site.footer_note || 'Designed in black & white. Built for everyday rituals.'}</p>
                </div>
            </footer>

            {whatsappFloatShow && site.whatsapp && (
                <a
                    href={site.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="WhatsApp"
                    title="WhatsApp"
                    className="fixed right-5 bottom-5 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:bg-[#1EBE5D]"
                >
                    <SocialIcon name="whatsapp" className="h-6 w-6" />
                </a>
            )}
        </div>
    );
}
