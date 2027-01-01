import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/components/AdminLayout';
import { Field } from '@/components/Ui';
import { SOCIAL_ICON_OPTIONS } from '@/components/SocialIcon';
import type { SharedProps } from '@/types';

type Props = SharedProps & { settings: Record<string, string> };

type FieldType = 'text' | 'textarea' | 'url' | 'toggle' | 'select';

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
    { key: 'footer_shop_heading', label: 'Shop column heading', type: 'text', group: 'Footer content', default: 'Shop' },
    { key: 'footer_all_products_label', label: 'All products link label', type: 'text', group: 'Footer content', default: 'All products' },
    { key: 'footer_information_heading', label: 'Information column heading', type: 'text', group: 'Footer content', default: 'Information' },
    { key: 'footer_contact_link_label', label: 'Contact link label', type: 'text', group: 'Footer content', default: 'Contact' },
    { key: 'footer_get_in_touch_heading', label: 'Get in touch column heading', type: 'text', group: 'Footer content', default: 'Get in touch' },
    { key: 'footer_copyright_text', label: 'Copyright text', type: 'text', group: 'Footer content', default: 'All rights reserved.' },
    { key: 'footer_note', label: 'Footer bottom note', type: 'text', group: 'Footer content', wide: true, default: 'Designed in black & white. Built for everyday rituals.' },
    { key: 'footer_about', label: 'Footer description', type: 'textarea', group: 'Footer content', wide: true },

    { key: 'footer_link_border', label: 'Footer link borders', type: 'toggle', group: 'Footer options', default: '0' },
    { key: 'footer_bottom_border', label: 'Footer bottom bar border', type: 'toggle', group: 'Footer options', default: '1' },

    { key: 'contact_email', label: 'Email', type: 'text', group: 'Contact details' },
    { key: 'contact_phone', label: 'Phone', type: 'text', group: 'Contact details' },
    { key: 'contact_address', label: 'Address', type: 'text', group: 'Contact details', wide: true },
    { key: 'business_hours', label: 'Business hours', type: 'text', group: 'Contact details' },

    { key: 'facebook', label: 'Facebook URL', type: 'url', group: 'Social links' },
    { key: 'facebook_icon', label: 'Facebook icon', type: 'select', group: 'Social links', default: 'facebook', options: SOCIAL_ICON_OPTIONS },
    { key: 'instagram', label: 'Instagram URL', type: 'url', group: 'Social links' },
    { key: 'instagram_icon', label: 'Instagram icon', type: 'select', group: 'Social links', default: 'instagram', options: SOCIAL_ICON_OPTIONS },
    { key: 'whatsapp', label: 'WhatsApp URL', type: 'url', group: 'Social links' },
    { key: 'whatsapp_icon', label: 'WhatsApp icon', type: 'select', group: 'Social links', default: 'whatsapp', options: SOCIAL_ICON_OPTIONS },
    { key: 'youtube', label: 'YouTube URL', type: 'url', group: 'Social links' },
    { key: 'youtube_icon', label: 'YouTube icon', type: 'select', group: 'Social links', default: 'youtube', options: SOCIAL_ICON_OPTIONS },
    { key: 'whatsapp_float_show', label: 'Show fixed WhatsApp button', type: 'toggle', group: 'Social links', default: '1' },
];

export default function FooterSettings({ settings }: Props) {
    const initial = Object.fromEntries(fields.map((field) => [field.key, settings[field.key] ?? field.default ?? ''])) as Record<string, string>;
    const form = useForm<Record<string, string>>(initial);
    const groups = Array.from(new Set(fields.map((field) => field.group)));

    return (
        <AdminLayout
            title="Footer"
            description="Control the website footer content, contact details, social links and footer options."
            actions={<button type="submit" form="footer-form" disabled={form.processing} className="btn btn-dark btn-sm disabled:opacity-50">Save footer</button>}
        >
            <Head title="Footer" />

            <form
                id="footer-form"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.put('/AuthAdmin/footer', { preserveScroll: true });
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
                                                value={form.data[field.key] || ''}
                                                onChange={(e) => form.setData(field.key, e.target.value)}
                                            />
                                        ) : field.type === 'toggle' ? (
                                            <select
                                                className="field"
                                                value={(form.data[field.key] || '') === '1' ? '1' : '0'}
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
                                        ) : (
                                            <input
                                                type={field.type === 'url' ? 'url' : 'text'}
                                                className="field"
                                                value={form.data[field.key] || ''}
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
