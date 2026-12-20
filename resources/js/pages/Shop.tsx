import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import PublicLayout from '@/components/PublicLayout';
import { Pagination, ProductCard } from '@/components/Ui';
import type { Category, Paginated, Product, SharedProps } from '@/types';

type ActiveCategory = Pick<Category, 'id' | 'name' | 'slug' | 'description' | 'image_url'>;

type Props = SharedProps & {
    products: Paginated<Product>;
    categories: Category[];
    filters: { q: string; category: string; sort: string };
    activeCategory?: ActiveCategory;
};

export default function Shop({ products, categories, filters, activeCategory, site }: Props) {
    const { url } = usePage();
    const [search, setSearch] = useState(filters.q);
    const isCategoryPage = url.startsWith('/category/');

    useEffect(() => setSearch(filters.q), [filters.q]);

    const update = (next: { q?: string; category?: string; sort?: string }) => {
        const params = {
            q: next.q ?? filters.q,
            category: next.category ?? filters.category,
            sort: next.sort ?? filters.sort,
        };
        router.get(isCategoryPage ? url : '/shop', params, { preserveState: true, preserveScroll: true });
    };

    return (
        <PublicLayout>
            <Head title={activeCategory?.name || 'Shop'} />

            <div className="border-b border-line bg-smoke">
                <div className="container-site py-12 md:py-16">
                    <p className="eyebrow mb-4 text-neutral-400">Collection</p>
                    <h1 className="display-title text-4xl md:text-6xl">{activeCategory?.name || 'All products'}</h1>
                    {activeCategory?.description && <p className="mt-4 max-w-xl text-sm leading-7 text-neutral-600">{activeCategory.description}</p>}
                </div>
            </div>

            <div className="container-site py-12">
                <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
                    <aside className="lg:sticky lg:top-28 lg:self-start">
                        <div className="border-b border-line pb-5">
                            <p className="eyebrow mb-4 text-neutral-500">Categories</p>
                            <ul className="space-y-1 text-sm">
                                <li>
                                    <Link href="/shop" className={`block py-1.5 ${!filters.category && !isCategoryPage ? 'font-semibold underline underline-offset-4' : 'text-neutral-500 hover:text-ink'}`}>
                                        All products
                                    </Link>
                                </li>
                                {categories.map((category) => (
                                    <li key={category.id}>
                                        <Link
                                            href={`/category/${category.slug}`}
                                            className={`block py-1.5 ${activeCategory?.slug === category.slug || filters.category === category.slug ? 'font-semibold underline underline-offset-4' : 'text-neutral-500 hover:text-ink'}`}
                                        >
                                            {category.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="border-b border-line py-5">
                            <p className="eyebrow mb-4 text-neutral-500">Search</p>
                            <form
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    update({ q: search });
                                }}
                                className="flex gap-2"
                            >
                                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Keywords..." className="field" />
                                <button className="btn btn-dark btn-sm" type="submit">Go</button>
                            </form>
                        </div>

                        <div className="py-5">
                            <p className="eyebrow mb-4 text-neutral-500">Sort by</p>
                            <select value={filters.sort} onChange={(event) => update({ sort: event.target.value })} className="field">
                                <option value="featured">Featured</option>
                                <option value="newest">Newest</option>
                                <option value="price_asc">Price: low to high</option>
                                <option value="price_desc">Price: high to low</option>
                                <option value="name">Name: A to Z</option>
                            </select>
                        </div>
                    </aside>

                    <div>
                        <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                            <p className="text-xs tracking-wide text-neutral-500">
                                Showing {products.from ?? 0}–{products.to ?? 0} of {products.total} products
                                {filters.q && <> for <span className="font-semibold text-ink">“{filters.q}”</span></>}
                            </p>
                            <select
                                value={filters.sort}
                                onChange={(event) => update({ sort: event.target.value })}
                                className="border-0 bg-transparent text-xs font-semibold tracking-wider uppercase lg:hidden"
                            >
                                <option value="featured">Featured</option>
                                <option value="newest">Newest</option>
                                <option value="price_asc">Price: low to high</option>
                                <option value="price_desc">Price: high to low</option>
                            </select>
                        </div>

                        {products.data.length > 0 ? (
                            <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3">
                                {products.data.map((product) => <ProductCard key={product.id} product={product} />)}
                            </div>
                        ) : (
                            <div className="border border-dashed border-line px-6 py-20 text-center">
                                <p className="text-lg font-semibold">Nothing found.</p>
                                <p className="mt-2 text-sm text-neutral-500">Try another keyword or browse the full collection.</p>
                                <Link href="/shop" className="btn btn-dark mt-6">View all products</Link>
                            </div>
                        )}

                        <Pagination links={products.links} />
                    </div>
                </div>
            </div>

            <section className="border-t border-line bg-ink py-14 text-white">
                <div className="container-site flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                    <div>
                        <p className="eyebrow mb-2 text-white/40">Free shipping</p>
                        <p className="text-xl font-semibold">On orders above {site.currency} {(Number(site.free_shipping_threshold || 0)).toLocaleString('en-PK')}</p>
                    </div>
                    <Link href="/contact" className="btn btn-light">Ask a question</Link>
                </div>
            </section>
        </PublicLayout>
    );
}
