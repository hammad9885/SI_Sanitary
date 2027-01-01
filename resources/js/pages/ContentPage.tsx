import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/components/PublicLayout';
import type { ContentPage, SharedProps } from '@/types';

type Props = SharedProps & { page: ContentPage };

export default function ContentPageView({ page, footerPages, site }: Props) {
    return (
        <PublicLayout>
            <Head title={page.title}>
                <meta name="description" content={page.meta_description || ''} head-key="site-description" />
            </Head>
            <div className="border-b border-line bg-smoke">
                <div className="container-site py-14 md:py-20">
                    <p className="eyebrow mb-4 text-neutral-400">{site.site_name}</p>
                    <h1 className="display-title text-4xl md:text-6xl">{page.title}</h1>
                </div>
            </div>

            <div className="container-site grid gap-12 py-14 md:py-20 lg:grid-cols-[220px_1fr] lg:gap-20">
                <aside className="lg:sticky lg:top-28 lg:self-start">
                    <p className="eyebrow mb-4 text-neutral-500">More info</p>
                    <ul className="space-y-2 text-sm">
                        {footerPages.map((item) => (
                            <li key={item.id}>
                                <Link
                                    href={`/pages/${item.slug}`}
                                    className={`block py-1.5 ${item.id === page.id ? 'font-semibold underline underline-offset-4' : 'text-neutral-500 hover:text-ink'}`}
                                >
                                    {item.title}
                                </Link>
                            </li>
                        ))}
                        <li><Link href="/contact" className="block py-1.5 text-neutral-500 hover:text-ink">Contact us</Link></li>
                    </ul>
                </aside>

                <article className="prose-site max-w-3xl text-sm" dangerouslySetInnerHTML={{ __html: page.body || '' }} />
            </div>
        </PublicLayout>
    );
}
