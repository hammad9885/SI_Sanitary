import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/components/AdminLayout';
import { Field } from '@/components/Ui';
import { SOCIAL_ICON_OPTIONS } from '@/components/SocialIcon';
import type { SharedProps } from '@/types';

type Props = SharedProps & { settings: Record<string, string>; keys: string[] };

type FieldType = 'text' | 'textarea' | 'url' | 'file' | 'number' | 'toggle' | 'select';

type SettingField = {
    key: string;
    label: string;
    type: FieldType;
    group: string;
    hint?: string;
    wide?: boolean;
    default?: string;
    options?: Array<{ value: string; label: string }>;
};

const fields: SettingField[] = [
    { key: 'site_name', label: 'Website name', type: 'text', group: 'Brand & identity' },
    { key: 'logo_text', label: 'Logo text', type: 'text', group: 'Brand & identity' },
    {
        key: 'logo_image',
        label: 'Logo image',
        type: 'file',
        group: 'Brand & identity',
        hint: 'Upload PNG, JPG or WebP. Leave empty to keep the current logo; the text logo is used until an image is uploaded.',
    },
    { key: 'tagline', label: 'Top bar tagline', type: 'text', group: 'Brand & identity' },

    { key: 'header_topbar_show', label: 'Show top bar', type: 'toggle', group: 'Header', default: '1' },
    { key: 'header_sticky', label: 'Sticky header', type: 'toggle', group: 'Header', default: '1' },
    { key: 'header_border', label: 'Header bottom border', type: 'toggle', group: 'Header', default: '1' },
    { key: 'header_link_border', label: 'Header link border', type: 'toggle', group: 'Header', default: '1' },
    { key: 'header_search_show', label: 'Show search icon', type: 'toggle', group: 'Header', default: '1' },
    { key: 'header_account_show', label: 'Show account icon', type: 'toggle', group: 'Header', default: '1' },
    { key: 'header_cart_show', label: 'Show cart icon', type: 'toggle', group: 'Header', default: '1' },

    { key: 'hero_badge', label: 'Hero eyebrow', type: 'text', group: 'Home hero' },
    { key: 'hero_title', label: 'Hero title (fallback)', type: 'text', group: 'Home hero' },
    { key: 'hero_subtitle', label: 'Hero subtitle', type: 'text', group: 'Home hero' },
    { key: 'hero_description', label: 'Hero description (fallback)', type: 'textarea', group: 'Home hero', wide: true },
    { key: 'hero_primary_text', label: 'Primary button label', type: 'text', group: 'Home hero' },
    { key: 'hero_primary_link', label: 'Primary button link', type: 'text', group: 'Home hero' },
    { key: 'hero_secondary_text', label: 'Secondary button label', type: 'text', group: 'Home hero' },
    { key: 'hero_secondary_link', label: 'Secondary button link', type: 'text', group: 'Home hero' },
    { key: 'hero_image', label: 'Hero image (fallback)', type: 'file', group: 'Home hero', hint: 'Used when no slider is active.' },

    { key: 'about_title', label: 'About title', type: 'text', group: 'About section' },
    { key: 'about_text', label: 'About text', type: 'textarea', group: 'About section', wide: true },
    { key: 'about_image', label: 'About image', type: 'file', group: 'About section' },

    { key: 'footer_shop_heading', label: 'Shop column heading', type: 'text', group: 'Footer', default: 'Shop' },
    { key: 'footer_all_products_label', label: 'All products link label', type: 'text', group: 'Footer', default: 'All products' },
    { key: 'footer_information_heading', label: 'Information column heading', type: 'text', group: 'Footer', default: 'Information' },
    { key: 'footer_contact_link_label', label: 'Contact link label', type: 'text', group: 'Footer', default: 'Contact' },
    { key: 'footer_get_in_touch_heading', label: 'Get in touch column heading', type: 'text', group: 'Footer', default: 'Get in touch' },
    { key: 'footer_copyright_text', label: 'Copyright text', type: 'text', group: 'Footer', default: 'All rights reserved.' },
    { key: 'footer_note', label: 'Footer bottom note', type: 'text', group: 'Footer', default: 'Designed in black & white. Built for everyday rituals.' },
    { key: 'footer_link_border', label: 'Footer link borders', type: 'toggle', group: 'Footer', default: '0' },
    { key: 'footer_bottom_border', label: 'Footer bottom bar border', type: 'toggle', group: 'Footer', default: '1' },

    { key: 'contact_email', label: 'Email', type: 'text', group: 'Contact & footer' },
    { key: 'contact_phone', label: 'Phone', type: 'text', group: 'Contact & footer' },
    { key: 'contact_address', label: 'Address', type: 'text', group: 'Contact & footer' },
    { key: 'business_hours', label: 'Business hours', type: 'text', group: 'Contact & footer' },
    { key: 'footer_about', label: 'Footer description', type: 'textarea', group: 'Contact & footer', wide: true },

    { key: 'facebook', label: 'Facebook URL', type: 'url', group: 'Social links' },
    { key: 'facebook_icon', label: 'Facebook icon', type: 'select', group: 'Social links', default: 'facebook', options: SOCIAL_ICON_OPTIONS },
    { key: 'instagram', label: 'Instagram URL', type: 'url', group: 'Social links' },
    { key: 'instagram_icon', label: 'Instagram icon', type: 'select', group: 'Social links', default: 'instagram', options: SOCIAL_ICON_OPTIONS },
    { key: 'whatsapp', label: 'WhatsApp URL', type: 'url', group: 'Social links' },
    { key: 'whatsapp_icon', label: 'WhatsApp icon', type: 'select', group: 'Social links', default: 'whatsapp', options: SOCIAL_ICON_OPTIONS },
    { key: 'youtube', label: 'YouTube URL', type: 'url', group: 'Social links' },
    { key: 'youtube_icon', label: 'YouTube icon', type: 'select', group: 'Social links', default: 'youtube', options: SOCIAL_ICON_OPTIONS },
    { key: 'whatsapp_float_show', label: 'Show fixed WhatsApp button', type: 'toggle', group: 'Social links', default: '1' },

    { key: 'currency', label: 'Currency code', type: 'text', group: 'Shop settings' },
    { key: 'shipping_fee', label: 'Shipping fee', type: 'number', group: 'Shop settings' },
    { key: 'free_shipping_threshold', label: 'Free shipping above', type: 'number', group: 'Shop settings' },
];

export default function Settings({ settings, site }: Props) {
    const initial = Object.fromEntries(fields.map((field) => [field.key, settings[field.key] ?? field.default ?? ''])) as Record<string, string>;
    const form = useForm<Record<string, string | File | null>>(initial);
    const groups = Array.from(new Set(fields.map((field) => field.group)));

    const mediaUrl = (path?: string) => !path ? '' : path.startsWith('/') || path.startsWith('http') ? path : `/storage/${path}`;

    return (
        <AdminLayout
            title="Site Settings"
            description="Edit global text, contact details, social links and shop settings. Every change appears across the website."
            actions={<button type="submit" form="settings-form" disabled={form.processing} className="btn btn-dark btn-sm disabled:opacity-50">Save changes</button>}
        >
            <Head title="Site settings" />

            <form
                id="settings-form"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.put('/AuthAdmin/settings', { preserveScroll: true });
                }}
                className="space-y-6"
            >
                {groups.map((group) => (
                    <section key={group} className="admin-card p-6">
                        <div className="mb-6 border-b border-neutral-200 pb-4">
                            <h2 className="text-sm font-semibold tracking-tight">{group}</h2>
                        </div>
                        <div className="grid gap-5 md:grid-cols-2">
                            {fields.filter((field) => field.group === group).map((field) => (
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
                                        ) : field.type === 'select' ? (
                                            <select
                                                className="field"
                                                value={String(form.data[field.key] || field.default || '')}
                                                onChange={(e) => form.setData(field.key, e.target.value)}
                                            >
                                                {(field.options || []).map((option) => (
                                                    <option key={option.value} value={option.value}>
                                                        {option.label}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : field.type === 'file' ? (
                                            <div>
                                                {mediaUrl(site[field.key]) && (
                                                    <img
                                                        src={mediaUrl(site[field.key])}
                                                        alt=""
                                                        className={`mb-3 h-24 w-40 border border-neutral-200 ${field.key === 'logo_image' ? 'bg-white p-2 object-contain' : 'object-cover'}`}
                                                    />
                                                )}
                                                <input
                                                    type="file"
                                                    accept={field.key === 'logo_image' ? 'image/png,image/jpeg,image/webp' : 'image/*'}
                                                    className="field"
                                                    onChange={(e) => form.setData(field.key, e.target.files?.[0] || null)}
                                                />
                                            </div>
                                        ) : (
                                            <input
                                                type={field.type === 'number' ? 'number' : field.type === 'url' ? 'url' : 'text'}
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
