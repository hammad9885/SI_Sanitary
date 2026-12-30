import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import PublicLayout from '@/components/PublicLayout';
import { ProductCard, SectionHeading } from '@/components/Ui';
import type { Category, Product, SharedProps, Slider } from '@/types';

type Props = SharedProps & {
    sliders: Slider[];
    categories: (Category & { products_count: number })[];
    featured: Product[];
    latest: Product[];
};

function Hero({ slides, site }: { slides: Slider[]; site: Record<string, string> }) {
    const [active, setActive] = useState(0);

    useEffect(() => {
        if (slides.length < 2) return;
        const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 6500);
        return () => window.clearInterval(timer);
    }, [slides.length]);

    if (slides.length === 0) {
        return (
            <section className="relative flex min-h-[620px] items-center overflow-hidden bg-ink text-white">
                <img src={site.hero_image || '/images/hero.svg'} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
                <div className="container-site relative z-10 py-24">
                    <p className="eyebrow mb-6 text-white/50">{site.hero_badge}</p>
                    <h1 className="display-title max-w-4xl text-5xl md:text-7xl">{site.hero_title}</h1>
                    {site.hero_subtitle && <p className="mt-4 text-base leading-7 text-white/80 md:text-lg">{site.hero_subtitle}</p>}
                    <p className="mt-6 max-w-xl text-sm leading-7 text-white/60">{site.hero_description}</p>
                    <div className="mt-9 flex flex-wrap gap-3">
                        <Link href={site.hero_primary_link || '/shop'} className="btn btn-light">{site.hero_primary_text || 'Explore'}</Link>
                        <Link href={site.hero_secondary_link || '/pages/about'} className="btn btn-outline border-white/40 text-white hover:bg-white hover:text-ink">
                            {site.hero_secondary_text || 'Our story'}
                        </Link>
                    </div>
                </div>
            </section>
        );
    }

    const slide = slides[active];

    return (
        <section className="relative min-h-[620px] overflow-hidden bg-ink text-white">
            {slides.map((item, index) => (
                <div key={item.id} className={`absolute inset-0 transition-opacity duration-700 ${index === active ? 'opacity-100' : 'opacity-0'}`}>
                    <img src={item.image_url} alt="" className="h-full w-full object-cover opacity-45" />
                    <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-transparent" />
                </div>
            ))}

            <div className="container-site relative z-10 flex min-h-[620px] flex-col justify-center py-24">
                <div key={slide.id} className="fade-in max-w-3xl">
                    <p className="eyebrow mb-6 text-white/50">{slide.subtitle || site.hero_badge}</p>
                    <h1 className="display-title text-5xl md:text-7xl">{slide.title}</h1>
                    {site.hero_subtitle && <p className="mt-4 text-base leading-7 text-white/80 md:text-lg">{site.hero_subtitle}</p>}
                    {slide.description && <p className="mt-6 max-w-lg text-sm leading-7 text-white/65">{slide.description}</p>}
                    <div className="mt-9 flex flex-wrap gap-3">
                        <Link href={slide.cta_link || '/shop'} className="btn btn-light">{slide.cta_text || 'Shop now'}</Link>
                        <Link href={site.hero_secondary_link || '/pages/about'} className="btn btn-outline border-white/40 text-white hover:bg-white hover:text-ink">{site.hero_secondary_text || 'Our story'}</Link>
                    </div>
                </div>

                <div className="mt-16 flex items-center gap-5">
                    <div className="flex gap-2">
                        {slides.map((item, index) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setActive(index)}
                                aria-label={`Slide ${index + 1}`}
                                className={`h-[2px] transition-all duration-300 ${index === active ? 'w-12 bg-white' : 'w-6 bg-white/30'}`}
                            />
                        ))}
                    </div>
                    <span className="text-xs tracking-[0.2em] text-white/40">
                        {String(active + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                    </span>
                </div>
            </div>

            <div className="absolute right-0 bottom-0 z-10 hidden md:flex">
                <button type="button" onClick={() => setActive((active - 1 + slides.length) % slides.length)} className="border border-white/20 px-5 py-4 text-white/70 hover:bg-white hover:text-ink" aria-label="Previous slide">←</button>
                <button type="button" onClick={() => setActive((active + 1) % slides.length)} className="border border-white/20 px-5 py-4 text-white/70 hover:bg-white hover:text-ink" aria-label="Next slide">→</button>
            </div>
        </section>
    );
}

export default function Home({ sliders, categories, featured, latest, site }: Props) {
    const s = (key: string, fallback: string) => site[key] || fallback;
    const flag = (key: string, fallback = true) =>
        site[key] === undefined || site[key] === '' ? fallback : site[key] === '1';

    const stats = [
        { number: s('home_stat_1_number', '01'), title: s('home_stat_1_title', 'Monochrome design'), text: s('home_stat_1_text', 'Timeless black & white palette') },
        { number: s('home_stat_2_number', '02'), title: s('home_stat_2_title', 'Solid materials'), text: s('home_stat_2_text', 'Brass, ceramic and refined finishes') },
        { number: s('home_stat_3_number', '03'), title: s('home_stat_3_title', 'Water conscious'), text: s('home_stat_3_text', 'Efficient flow, less waste') },
        { number: s('home_stat_4_number', '04'), title: s('home_stat_4_title', 'Nationwide delivery'), text: s('home_stat_4_text', 'Across Pakistan, door to door') },
    ];

    const aboutFeatures = [
        { title: s('home_about_feature_1_title', 'Design'), text: s('home_about_feature_1_text', 'Honest geometry, no ornament for ornament’s sake.') },
        { title: s('home_about_feature_2_title', 'Quality'), text: s('home_about_feature_2_text', 'Materials chosen for a long, useful life.') },
        { title: s('home_about_feature_3_title', 'Service'), text: s('home_about_feature_3_text', 'A real team, one call away.') },
        { title: s('home_about_feature_4_title', 'Value'), text: s('home_about_feature_4_text', 'Direct to you, without showroom markups.') },
    ];

    return (
        <PublicLayout>
            <Head title={site.site_name || 'Home'} />
            <Hero slides={sliders} site={site} />

            {flag('home_stats_show') && (
            <section className="border-b border-line">
                <div className="container-site grid grid-cols-2 divide-x divide-line md:grid-cols-4">
                    {stats.map((item) => (
                        <div key={item.number} className="px-4 py-8 md:px-8 md:py-10">
                            <p className="eyebrow mb-3 text-neutral-400">{item.number}</p>
                            <p className="text-sm font-semibold">{item.title}</p>
                            <p className="mt-1 text-xs leading-5 text-neutral-500">{item.text}</p>
                        </div>
                    ))}
                </div>
            </section>
            )}

            {flag('home_collections_show') && (
            <section className="container-site py-24">
                <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
                    <SectionHeading
                        eyebrow={s('home_collections_eyebrow', 'Collections')}
                        title={s('home_collections_title', 'Find your fit.')}
                        description={s('home_collections_description', 'Considered pieces for every corner of the bathroom.')}
                    />
                    <Link href={s('home_collections_button_link', '/shop')} className="btn btn-outline">{s('home_collections_button_text', 'View all products')}</Link>
                </div>
                <div className="grid grid-cols-2 gap-px overflow-hidden border border-line bg-line md:grid-cols-4">
                    {categories.map((category, index) => (
                        <Link key={category.id} href={`/category/${category.slug}`} className="group relative aspect-[4/3] overflow-hidden bg-smoke">
                            <img src={category.image_url} alt={category.name} loading="lazy" className="h-full w-full object-cover grayscale transition-transform duration-500 group-hover:scale-105" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                                <p className="eyebrow mb-1 text-white/50">{String(index + 1).padStart(2, '0')}</p>
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="text-lg font-semibold tracking-tight">{category.name}</h3>
                                    <span className="text-lg transition-transform group-hover:translate-x-1">→</span>
                                </div>
                                <p className="mt-1 text-[11px] text-white/60">{category.products_count} pieces</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
            )}

            {flag('home_featured_show') && (
            <section className="border-y border-line bg-smoke">
                <div className="container-site py-24">
                    <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
                        <SectionHeading
                            eyebrow={s('home_featured_eyebrow', 'Selected pieces')}
                            title={s('home_featured_title', 'Made to be noticed.')}
                            description={s('home_featured_description', 'A small edit of our most loved forms.')}
                        />
                        <Link href={s('home_featured_link', '/shop')} className="text-xs font-semibold tracking-[0.16em] uppercase link-underline">{s('home_featured_link_text', 'Shop the collection')}</Link>
                    </div>
                    <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
                        {featured.map((product) => <ProductCard key={product.id} product={product} />)}
                    </div>
                </div>
            </section>
            )}

            {flag('home_about_show') && (
            <section className="container-site py-24">
                <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
                    <div className="relative aspect-[4/5] overflow-hidden bg-smoke">
                        <img src={site.about_image || '/images/products/basin.svg'} alt="Our studio" className="h-full w-full object-cover grayscale" />
                        <div className="absolute bottom-0 left-0 bg-ink px-8 py-6 text-white">
                            <p className="display-title text-4xl">{s('home_about_badge_number', '10+')}</p>
                            <p className="eyebrow mt-1 text-white/50">{s('home_about_badge_text', 'Years of craft')}</p>
                        </div>
                    </div>
                    <div>
                        <SectionHeading eyebrow={s('home_about_eyebrow', 'Our philosophy')} title={site.about_title || 'Built for the way you live.'} description={site.about_text} />
                        <div className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-8">
                            {aboutFeatures.map((feature) => (
                                <div key={feature.title}>
                                    <p className="text-sm font-semibold">{feature.title}</p>
                                    <p className="mt-2 text-xs leading-6 text-neutral-500">{feature.text}</p>
                                </div>
                            ))}
                        </div>
                        <Link href={s('home_about_button_link', '/pages/about')} className="btn btn-dark mt-9">{s('home_about_button_text', 'Read our story')}</Link>
                    </div>
                </div>
            </section>
            )}

            {flag('home_latest_show') && latest.length > 0 && (
                <section className="border-t border-line">
                    <div className="container-site py-24">
                        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
                            <SectionHeading eyebrow={s('home_latest_eyebrow', 'Just landed')} title={s('home_latest_title', 'New arrivals.')} />
                            <Link href={s('home_latest_link', '/shop?sort=newest')} className="text-xs font-semibold tracking-[0.16em] uppercase link-underline">{s('home_latest_link_text', 'See everything')}</Link>
                        </div>
                        <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
                            {latest.map((product) => <ProductCard key={product.id} product={product} />)}
                        </div>
                    </div>
                </section>
            )}

            {flag('home_cta_show') && (
            <section className="bg-ink text-white">
                <div className="container-site flex flex-col items-start justify-between gap-8 py-16 md:flex-row md:items-center">
                    <div>
                        <p className="eyebrow mb-4 text-white/50">{s('home_cta_eyebrow', 'Need a hand?')}</p>
                        <h2 className="display-title max-w-2xl text-3xl md:text-4xl">{s('home_cta_title', 'Let’s find the right pieces for your space.')}</h2>
                    </div>
                    <Link href={s('home_cta_button_link', '/contact')} className="btn btn-light shrink-0">{s('home_cta_button_text', 'Talk to our team')}</Link>
                </div>
            </section>
            )}
        </PublicLayout>
    );
}
