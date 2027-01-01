import { Head, useForm, usePage } from '@inertiajs/react';
import PublicLayout from '@/components/PublicLayout';
import { Field } from '@/components/Ui';
import type { SharedProps } from '@/types';

export default function Contact() {
    const { site, flash } = usePage<SharedProps>().props;
    const form = useForm({ name: '', email: '', phone: '', subject: '', message: '' });

    const flag = (key: string, fallback = true) =>
        site[key] === undefined || site[key] === '' ? fallback : site[key] === '1';

    const address = (site.contact_address || '').trim();
    const mapEmbed = (site.contact_map_embed || '').trim();
    const mapLink = (site.contact_map_link || '').trim();
    const fallbackEmbed = address ? `https://maps.google.com/maps?q=${encodeURIComponent(address)}&output=embed` : '';
    const embedSrc = mapEmbed || fallbackEmbed;
    const directionsHref = mapLink || (address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : '');
    const showMap = flag('contact_map_show') && Boolean(embedSrc || directionsHref);

    return (
        <PublicLayout>
            <Head title="Contact" />
            <div className="container-site py-12 md:py-16">
                <p className="eyebrow mb-4 text-neutral-400">{site.contact_page_eyebrow || 'Say hello'}</p>
                <h1 className="display-title text-4xl md:text-6xl">{site.contact_page_title || 'Let’s talk.'}</h1>
                <p className="mt-5 max-w-xl text-sm leading-7 text-neutral-600">
                  {site.contact_page_intro || 'Questions about a product, an order or a custom requirement — our team is here to help.'}
                </p>

                <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_360px]">
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.post('/contact', { preserveScroll: true, onSuccess: () => form.reset() });
                        }}
                        className="border border-line p-6 md:p-8"
                    >
                        {flash.success && <p className="mb-6 bg-ink p-3 text-xs text-white">{flash.success}</p>}
                        <div className="grid gap-5 md:grid-cols-2">
                            <Field label="Name" error={form.errors.name}>
                                <input className="field" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} placeholder="Your name" />
                            </Field>
                            <Field label="Email" error={form.errors.email}>
                                <input type="email" className="field" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} placeholder="you@example.com" />
                            </Field>
                            <Field label="Phone">
                                <input className="field" value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} placeholder="+92 300 1234567" />
                            </Field>
                            <Field label="Subject">
                                <input className="field" value={form.data.subject} onChange={(e) => form.setData('subject', e.target.value)} placeholder="What is this about?" />
                            </Field>
                            <div className="md:col-span-2">
                                <Field label="Message" error={form.errors.message}>
                                    <textarea className="field min-h-40" value={form.data.message} onChange={(e) => form.setData('message', e.target.value)} placeholder="Tell us a little more..." />
                                </Field>
                            </div>
                        </div>
                        <button type="submit" disabled={form.processing} className="btn btn-dark mt-7 disabled:opacity-50">
                            {form.processing ? 'Sending...' : 'Send message'}
                        </button>
                    </form>

                    <aside className="space-y-8 bg-ink p-8 text-white">
                        <div>
                            <p className="eyebrow mb-3 text-white/40">{site.contact_visit_label || 'Visit us'}</p>
                            <p className="text-sm leading-7 text-white/70">{site.contact_address}</p>
                        </div>
                        <div>
                            <p className="eyebrow mb-3 text-white/40">{site.contact_call_label || 'Call'}</p>
                            <a href={`tel:${site.contact_phone}`} className="text-sm text-white/70 hover:text-white">{site.contact_phone}</a>
                        </div>
                        <div>
                            <p className="eyebrow mb-3 text-white/40">{site.contact_email_label || 'Email'}</p>
                            <a href={`mailto:${site.contact_email}`} className="text-sm text-white/70 hover:text-white">{site.contact_email}</a>
                        </div>
                        <div>
                            <p className="eyebrow mb-3 text-white/40">{site.contact_hours_label || 'Hours'}</p>
                            <p className="text-sm text-white/70">{site.business_hours}</p>
                        </div>
                    </aside>
                </div>

                {showMap && (
                    <section className="mt-14">
                        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                            <h2 className="display-title text-2xl md:text-3xl">{site.contact_map_heading || 'Find us on the map'}</h2>
                            {directionsHref && (
                                <a href={directionsHref} target="_blank" rel="noreferrer" className="text-xs font-semibold tracking-[0.16em] uppercase link-underline">
                                    {site.contact_map_link_text || 'Open in Google Maps'} ↗
                                </a>
                            )}
                        </div>
                        {embedSrc ? (
                            <div className="overflow-hidden border border-line">
                                <iframe
                                    title="Location map"
                                    src={embedSrc}
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    className="h-[340px] w-full grayscale md:h-[420px]"
                                />
                            </div>
                        ) : (
                            <a href={directionsHref} target="_blank" rel="noreferrer" className="btn btn-outline">
                                {site.contact_map_link_text || 'Open in Google Maps'}
                            </a>
                        )}
                    </section>
                )}
            </div>
        </PublicLayout>
    );
}
