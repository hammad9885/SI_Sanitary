import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/components/AdminLayout';
import { Field } from '@/components/Ui';
import type { SharedProps } from '@/types';

type Props = SharedProps & { settings: Record<string, string> };

type FieldType = 'text' | 'textarea' | 'url' | 'file' | 'toggle';

type SettingField = {
    key: string;
    label: string;
    type: FieldType;
    hint?: string;
    wide?: boolean;
    default?: string;
};

type Section = {
    title: string;
    description?: string;
    fields: SettingField[];
};

const statFields = (index: number, number: string, title: string, text: string): SettingField[] => [
    { key: `home_stat_${index}_number`, label: `Stat ${index} — number`, type: 'text', default: number },
    { key: `home_stat_${index}_title`, label: `Stat ${index} — title`, type: 'text', default: title },
    { key: `home_stat_${index}_text`, label: `Stat ${index} — text`, type: 'text', default: text },
];

const featureFields = (index: number, title: string, text: string): SettingField[] => [
    { key: `home_about_feature_${index}_title`, label: `Feature ${index} — title`, type: 'text', default: title },
    { key: `home_about_feature_${index}_text`, label: `Feature ${index} — text`, type: 'text', wide: true, default: text },
];

const sections: Section[] = [
    {
        title: 'Hero section',
        description: 'The main banner. Active Hero Sliders replace the image/text, but the button links below are used across the hero.',
        fields: [
            { key: 'hero_badge', label: 'Eyebrow / badge', type: 'text', default: 'MODERN BATHROOM COLLECTION' },
            { key: 'hero_title', label: 'Title', type: 'text', wide: true, default: 'Quiet luxury for every bathroom.' },
            { key: 'hero_subtitle', label: 'Subtitle', type: 'text', default: 'Sanitary ware' },
            { key: 'hero_description', label: 'Description', type: 'textarea', wide: true, default: 'Precision-crafted toilets, basins, faucets and fittings designed in black and white for spaces that breathe.' },
            { key: 'hero_primary_text', label: 'Primary button label', type: 'text', default: 'Explore collection' },
            { key: 'hero_primary_link', label: 'Primary button link', type: 'url', default: '/shop' },
            { key: 'hero_secondary_text', label: 'Secondary button label', type: 'text', default: 'Our story' },
            { key: 'hero_secondary_link', label: 'Secondary button link', type: 'url', default: '/pages/about' },
            { key: 'hero_image', label: 'Fallback hero image', type: 'file', wide: true, hint: 'Used only when no hero slider is active. PNG, JPG or WebP.' },
        ],
    },
    {
        title: 'Trust / stats strip',
        description: 'The four numbered points directly under the hero.',
        fields: [
            { key: 'home_stats_show', label: 'Show stats strip', type: 'toggle', default: '1' },
            ...statFields(1, '01', 'Monochrome design', 'Timeless black & white palette'),
            ...statFields(2, '02', 'Solid materials', 'Brass, ceramic and refined finishes'),
            ...statFields(3, '03', 'Water conscious', 'Efficient flow, less waste'),
            ...statFields(4, '04', 'Nationwide delivery', 'Across Pakistan, door to door'),
        ],
    },
    {
        title: 'Collections section',
        description: 'The category grid (“Find your fit”).',
        fields: [
            { key: 'home_collections_show', label: 'Show collections', type: 'toggle', default: '1' },
            { key: 'home_collections_eyebrow', label: 'Eyebrow', type: 'text', default: 'Collections' },
            { key: 'home_collections_title', label: 'Title', type: 'text', default: 'Find your fit.' },
            { key: 'home_collections_description', label: 'Description', type: 'textarea', wide: true, default: 'Considered pieces for every corner of the bathroom.' },
            { key: 'home_collections_button_text', label: 'Button label', type: 'text', default: 'View all products' },
            { key: 'home_collections_button_link', label: 'Button link', type: 'url', default: '/shop' },
        ],
    },
    {
        title: 'Featured products section',
        description: 'The “Selected pieces” product grid. Products are chosen with the Featured flag in Products.',
        fields: [
            { key: 'home_featured_show', label: 'Show featured products', type: 'toggle', default: '1' },
            { key: 'home_featured_eyebrow', label: 'Eyebrow', type: 'text', default: 'Selected pieces' },
            { key: 'home_featured_title', label: 'Title', type: 'text', default: 'Made to be noticed.' },
            { key: 'home_featured_description', label: 'Description', type: 'textarea', wide: true, default: 'A small edit of our most loved forms.' },
            { key: 'home_featured_link_text', label: 'Link label', type: 'text', default: 'Shop the collection' },
            { key: 'home_featured_link', label: 'Link', type: 'url', default: '/shop' },
        ],
    },
    {
        title: 'Philosophy / about section',
        description: 'The image, story and four feature points block.',
        fields: [
            { key: 'home_about_show', label: 'Show about section', type: 'toggle', default: '1' },
            { key: 'about_image', label: 'Section image', type: 'file', wide: true, hint: 'PNG, JPG or WebP.' },
            { key: 'home_about_badge_number', label: 'Badge number', type: 'text', default: '10+' },
            { key: 'home_about_badge_text', label: 'Badge text', type: 'text', default: 'Years of craft' },
            { key: 'home_about_eyebrow', label: 'Eyebrow', type: 'text', default: 'Our philosophy' },
            { key: 'about_title', label: 'Title', type: 'text', wide: true, default: 'Built for the way you live.' },
            { key: 'about_text', label: 'Description', type: 'textarea', wide: true, default: 'From the first sketch to the final polish, every SIRFAN TRADERS piece is made with uncompromising attention to detail. We believe a bathroom should feel calm, functional and quietly beautiful — every single day.' },
            ...featureFields(1, 'Design', 'Honest geometry, no ornament for ornament’s sake.'),
            ...featureFields(2, 'Quality', 'Materials chosen for a long, useful life.'),
            ...featureFields(3, 'Service', 'A real team, one call away.'),
            ...featureFields(4, 'Value', 'Direct to you, without showroom markups.'),
            { key: 'home_about_button_text', label: 'Button label', type: 'text', default: 'Read our story' },
            { key: 'home_about_button_link', label: 'Button link', type: 'url', default: '/pages/about' },
        ],
    },
    {
        title: 'New arrivals section',
        description: 'The latest products row (“Just landed”).',
        fields: [
            { key: 'home_latest_show', label: 'Show new arrivals', type: 'toggle', default: '1' },
            { key: 'home_latest_eyebrow', label: 'Eyebrow', type: 'text', default: 'Just landed' },
            { key: 'home_latest_title', label: 'Title', type: 'text', default: 'New arrivals.' },
            { key: 'home_latest_link_text', label: 'Link label', type: 'text', default: 'See everything' },
            { key: 'home_latest_link', label: 'Link', type: 'url', default: '/shop?sort=newest' },
        ],
    },
    {
        title: 'Bottom call to action',
        description: 'The dark strip at the bottom of the home page.',
        fields: [
            { key: 'home_cta_show', label: 'Show call to action', type: 'toggle', default: '1' },
            { key: 'home_cta_eyebrow', label: 'Eyebrow', type: 'text', default: 'Need a hand?' },
            { key: 'home_cta_title', label: 'Title', type: 'text', wide: true, default: 'Let’s find the right pieces for your space.' },
            { key: 'home_cta_button_text', label: 'Button label', type: 'text', default: 'Talk to our team' },
            { key: 'home_cta_button_link', label: 'Button link', type: 'url', default: '/contact' },
        ],
    },
];

const allFields = sections.flatMap((section) => section.fields);

export default function HomePageEditor({ settings, site }: Props) {
    const initial = Object.fromEntries(
        allFields.map((field) => [
            field.key,
            field.type === 'file' ? null : (settings[field.key] ?? field.default ?? ''),
        ]),
    ) as Record<string, string | File | null>;

    const form = useForm(initial);
    const mediaUrl = (path?: string) => (!path ? '' : path.startsWith('/') || path.startsWith('http') ? path : `/storage/${path}`);

    return (
        <AdminLayout
            title="Home Page"
            description="Control every section, heading, button and image of the website home page. Changes appear after saving."
            actions={<button type="submit" form="home-page-form" disabled={form.processing} className="btn btn-dark btn-sm disabled:opacity-50">Save home page</button>}
        >
            <Head title="Home page" />

            <form
                id="home-page-form"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.put('/AuthAdmin/home', { preserveScroll: true });
                }}
                className="space-y-6"
            >
                {sections.map((section) => (
                    <section key={section.title} className="admin-card p-6">
                        <div className="mb-6 border-b border-neutral-200 pb-4">
                            <h2 className="text-sm font-semibold tracking-tight">{section.title}</h2>
                            {section.description && <p className="mt-1 text-xs leading-5 text-neutral-500">{section.description}</p>}
                        </div>
                        <div className="grid gap-5 md:grid-cols-2">
                            {section.fields.map((field) => (
                                <div key={field.key} className={field.wide ? 'md:col-span-2' : ''}>
                                    <Field label={field.label} hint={field.hint} error={form.errors[field.key]}>
                                        {field.type === 'textarea' ? (
                                            <textarea
                                                className="field min-h-24"
                                                value={String(form.data[field.key] || '')}
                                                onChange={(e) => form.setData(field.key, e.target.value)}
                                            />
                                        ) : field.type === 'toggle' ? (
                                            <select
                                                className="field"
                                                value={String(form.data[field.key] || '') === '1' ? '1' : '0'}
                                                onChange={(e) => form.setData(field.key, e.target.value)}
                                            >
                                                <option value="1">Yes</option>
                                                <option value="0">No</option>
                                            </select>
                                        ) : field.type === 'file' ? (
                                            <div>
                                                {mediaUrl(site[field.key]) && (
                                                    <img
                                                        src={mediaUrl(site[field.key])}
                                                        alt=""
                                                        className={`mb-3 h-24 w-40 border border-neutral-200 ${field.key === 'about_image' ? 'object-cover' : 'bg-white p-2 object-contain'}`}
                                                    />
                                                )}
                                                <input
                                                    type="file"
                                                    accept="image/png,image/jpeg,image/webp"
                                                    className="field"
                                                    onChange={(e) => form.setData(field.key, e.target.files?.[0] || null)}
                                                />
                                            </div>
                                        ) : (
                                            <input
                                                type={field.type === 'url' ? 'url' : 'text'}
                                                className="field"
                                                value={String(form.data[field.key] || '')}
                                                onChange={(e) => form.setData(field.key, e.target.value)}
                                            />
                                        )}
                                    </Field>
                                </div>
                            ))}
                        </div>
                    </section>
                ))}
            </form>
        </AdminLayout>
    );
}
