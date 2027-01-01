import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/components/AdminLayout';
import { Field } from '@/components/Ui';
import type { SharedProps } from '@/types';

type Props = SharedProps & { settings: Record<string, string> };

type FieldType = 'text' | 'file' | 'toggle';

type SettingField = {
    key: string;
    label: string;
    type: FieldType;
    group: string;
    hint?: string;
    wide?: boolean;
    default?: string;
};

const fields: SettingField[] = [
    { key: 'site_name', label: 'Website name', type: 'text', group: 'Brand & logo' },
    { key: 'logo_text', label: 'Logo text', type: 'text', group: 'Brand & logo' },
    {
        key: 'logo_image',
        label: 'Logo image',
        type: 'file',
        group: 'Brand & logo',
        wide: true,
        hint: 'Upload PNG, JPG or WebP. Leave empty to keep the current logo; the text logo is used until an image is uploaded.',
    },
    { key: 'tagline', label: 'Top bar tagline', type: 'text', group: 'Brand & logo', wide: true },

    { key: 'header_topbar_show', label: 'Show top bar', type: 'toggle', group: 'Header options', default: '1' },
    { key: 'header_sticky', label: 'Sticky header', type: 'toggle', group: 'Header options', default: '1' },
    { key: 'header_border', label: 'Header bottom border', type: 'toggle', group: 'Header options', default: '1' },
    { key: 'header_link_border', label: 'Header link border', type: 'toggle', group: 'Header options', default: '1' },
    { key: 'header_search_show', label: 'Show search icon', type: 'toggle', group: 'Header options', default: '1' },
    { key: 'header_account_show', label: 'Show account icon', type: 'toggle', group: 'Header options', default: '1' },
    { key: 'header_cart_show', label: 'Show cart icon', type: 'toggle', group: 'Header options', default: '1' },
];

export default function HeaderSettings({ settings, site }: Props) {
    const initial = Object.fromEntries(fields.map((field) => [field.key, settings[field.key] ?? field.default ?? ''])) as Record<string, string>;
    const form = useForm<Record<string, string | File | null>>(initial);
    const groups = Array.from(new Set(fields.map((field) => field.group)));

    const mediaUrl = (path?: string) => !path ? '' : path.startsWith('/') || path.startsWith('http') ? path : `/storage/${path}`;

    return (
        <AdminLayout
            title="Header"
            description="Control the website header, logo, top bar and header icons."
            actions={<button type="submit" form="header-form" disabled={form.processing} className="btn btn-dark btn-sm disabled:opacity-50">Save header</button>}
        >
            <Head title="Header" />

            <form
                id="header-form"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.put('/AuthAdmin/header', { preserveScroll: true });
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
                                        {field.type === 'toggle' ? (
                                            <label className="flex cursor-pointer items-center gap-3 border border-line bg-white px-3 py-2.5">
                                                <input
                                                    type="checkbox"
                                                    name={field.key}
                                                    value="1"
                                                    checked={String(form.data[field.key] ?? '') === '1'}
                                                    onChange={(e) => form.setData(field.key, e.target.checked ? '1' : '0')}
                                                    className="h-4 w-4 accent-black"
                                                />
                                                <span className="text-xs font-medium text-ink">
                                                    {String(form.data[field.key] ?? '') === '1' ? 'Yes' : 'No'}
                                                </span>
                                            </label>
                                        ) : field.type === 'file' ? (
                                            <div>
                                                {mediaUrl(site[field.key]) && (
                                                    <img
                                                        src={mediaUrl(site[field.key])}
                                                        alt=""
                                                        className="mb-3 h-24 w-40 border border-neutral-200 bg-white object-contain p-2"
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
                                                type="text"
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
