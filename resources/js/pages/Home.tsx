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
                        <Link href="/pages/about" className="btn btn-outline border-white/40 text-white hover:bg-white hover:text-ink">Our story</Link>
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
    return (
        <PublicLayout>
            <Head title={site.site_name || 'Home'} />
            <Hero slides={sliders} site={site} />

            <section className="border-b border-line">
                <div className="container-site grid grid-cols-2 divide-x divide-line md:grid-cols-4">
                    {[
                        ['01', 'Monochrome design', 'Timeless black & white palette'],
                        ['02', 'Solid materials', 'Brass, ceramic and refined finishes'],
                        ['03', 'Water conscious', 'Efficient flow, less waste'],
                        ['04', 'Nationwide delivery', 'Across Pakistan, door to door'],
                    ].map(([number, title, text]) => (
                        <div key={number} className="px-4 py-8 md:px-8 md:py-10">
                            <p className="eyebrow mb-3 text-neutral-400">{number}</p>
                            <p className="text-sm font-semibold">{title}</p>
                            <p className="mt-1 text-xs leading-5 text-neutral-500">{text}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="container-site py-24">
                <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
                    <SectionHeading eyebrow="Collections" title="Find your fit." description="Considered pieces for every corner of the bathroom." />
                    <Link href="/shop" className="btn btn-outline">View all products</Link>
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

            <section className="border-y border-line bg-smoke">
                <div className="container-site py-24">
                    <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
                        <SectionHeading eyebrow="Selected pieces" title="Made to be noticed." description="A small edit of our most loved forms." />
                        <Link href="/shop" className="text-xs font-semibold tracking-[0.16em] uppercase link-underline">Shop the collection</Link>
                    </div>
                    <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
                        {featured.map((product) => <ProductCard key={product.id} product={product} />)}
                    </div>
                </div>
            </section>

            <section className="container-site py-24">
                <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
                    <div className="relative aspect-[4/5] overflow-hidden bg-smoke">
                        <img src={site.about_image || '/images/products/basin.svg'} alt="Our studio" className="h-full w-full object-cover grayscale" />
                        <div className="absolute bottom-0 left-0 bg-ink px-8 py-6 text-white">
                            <p className="display-title text-4xl">10+</p>
                            <p className="eyebrow mt-1 text-white/50">Years of craft</p>
                        </div>
                    </div>
                    <div>
                        <SectionHeading eyebrow="Our philosophy" title={site.about_title || 'Built for the way you live.'} description={site.about_text} />
                        <div className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-8">
                            {[
                                ['Design', 'Honest geometry, no ornament for ornament’s sake.'],
                                ['Quality', 'Materials chosen for a long, useful life.'],
                                ['Service', 'A real team, one call away.'],
                                ['Value', 'Direct to you, without showroom markups.'],
                            ].map(([title, text]) => (
                                <div key={title}>
                                    <p className="text-sm font-semibold">{title}</p>
                                    <p className="mt-2 text-xs leading-6 text-neutral-500">{text}</p>
                                </div>
                            ))}
                        </div>
                        <Link href="/pages/about" className="btn btn-dark mt-9">Read our story</Link>
                    </div>
                </div>
            </section>

            {latest.length > 0 && (
                <section className="border-t border-line">
                    <div className="container-site py-24">
                        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
                            <SectionHeading eyebrow="Just landed" title="New arrivals." />
                            <Link href="/shop?sort=newest" className="text-xs font-semibold tracking-[0.16em] uppercase link-underline">See everything</Link>
                        </div>
                        <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
                            {latest.map((product) => <ProductCard key={product.id} product={product} />)}
                        </div>
                    </div>
                </section>
            )}

            <section className="bg-ink text-white">
                <div className="container-site flex flex-col items-start justify-between gap-8 py-16 md:flex-row md:items-center">
                    <div>
                        <p className="eyebrow mb-4 text-white/50">Need a hand?</p>
                        <h2 className="display-title max-w-2xl text-3xl md:text-4xl">Let’s find the right pieces for your space.</h2>
                    </div>
                    <Link href="/contact" className="btn btn-light shrink-0">Talk to our team</Link>
                </div>
            </section>
        </PublicLayout>
    );
}
