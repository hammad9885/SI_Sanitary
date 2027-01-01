import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/components/AdminLayout';
import { Field } from '@/components/Ui';
import type { SharedProps } from '@/types';

type Props = SharedProps & { settings: Record<string, string> };

type FieldType = 'text' | 'textarea' | 'url' | 'email' | 'toggle';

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

const sections: Section[] = [
    {
        title: 'Page heading',
        description: 'The title and introduction at the top of the Contact page.',
        fields: [
            { key: 'contact_page_eyebrow', label: 'Eyebrow', type: 'text', default: 'Say hello' },
            { key: 'contact_page_title', label: 'Title', type: 'text', wide: true, default: 'Let’s talk.' },
            { key: 'contact_page_intro', label: 'Introduction', type: 'textarea', wide: true, default: 'Questions about a product, an order or a custom requirement — our team is here to help.' },
        ],
    },
    {
        title: 'Contact information',
        description: 'Details shown in the dark information panel beside the form. These are the same values used across the website footer.',
        fields: [
            { key: 'contact_visit_label', label: 'Address label', type: 'text', default: 'Visit us' },
            { key: 'contact_address', label: 'Address', type: 'textarea', wide: true, default: '42 Design Street, Lahore, Pakistan' },
            { key: 'contact_call_label', label: 'Phone label', type: 'text', default: 'Call' },
            { key: 'contact_phone', label: 'Phone number', type: 'text', default: '+92 300 1234567' },
            { key: 'contact_email_label', label: 'Email label', type: 'text', default: 'Email' },
            { key: 'contact_email', label: 'Email address', type: 'email', default: 'hello@sirfantraders.pk' },
            { key: 'contact_hours_label', label: 'Hours label', type: 'text', default: 'Hours' },
            { key: 'business_hours', label: 'Business hours', type: 'text', default: 'Mon – Sat, 9:00 AM – 7:00 PM' },
        ],
    },
    {
        title: 'Google Map',
        description: 'Show a map on the Contact page. Leave the embed empty to automatically show a map for the address above.',
        fields: [
            { key: 'contact_map_show', label: 'Show map', type: 'toggle', default: '1' },
            { key: 'contact_map_heading', label: 'Map heading', type: 'text', default: 'Find us on the map' },
            {
                key: 'contact_map_embed',
                label: 'Google Maps embed URL or iframe code',
                type: 'textarea',
                wide: true,
                hint: 'In Google Maps choose Share → Embed a map → Copy HTML, then paste the full iframe code here (or just the https://www.google.com/maps/embed... URL).',
            },
            { key: 'contact_map_link', label: 'Google Maps link (optional)', type: 'url', wide: true, hint: 'Leave empty to link to a map search for the address above.' },
            { key: 'contact_map_link_text', label: 'Map link label', type: 'text', default: 'Open in Google Maps' },
        ],
    },
    {
        title: 'Form message',
        description: 'The confirmation shown after a customer sends the contact form.',
        fields: [
            { key: 'contact_success_message', label: 'Success message', type: 'textarea', wide: true, default: 'Thank you — your message has been received.' },
        ],
    },
];

const allFields = sections.flatMap((section) => section.fields);

export default function ContactPageEditor({ settings }: Props) {
    const initial = Object.fromEntries(
        allFields.map((field) => [field.key, settings[field.key] ?? field.default ?? '']),
    ) as Record<string, string>;

    const form = useForm<Record<string, string>>(initial);

    return (
        <AdminLayout
            title="Contact Page"
            description="Control the Contact page heading, information, map and form confirmation message."
            actions={<button type="submit" form="contact-page-form" disabled={form.processing} className="btn btn-dark btn-sm disabled:opacity-50">Save contact page</button>}
        >
            <Head title="Contact page" />

            <form
                id="contact-page-form"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.put('/AuthAdmin/contact-page', { preserveScroll: true });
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
                                                value={form.data[field.key] || ''}
                                                onChange={(e) => form.setData(field.key, e.target.value)}
                                            />
                                        ) : field.type === 'toggle' ? (
                                            <select
                                                className="field"
                                                value={form.data[field.key] === '1' ? '1' : '0'}
                                                onChange={(e) => form.setData(field.key, e.target.value)}
                                            >
                                                <option value="1">Yes</option>
                                                <option value="0">No</option>
                                            </select>
                                        ) : (
                                            <input
                                                type={field.type === 'email' ? 'email' : field.type === 'url' ? 'url' : 'text'}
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
