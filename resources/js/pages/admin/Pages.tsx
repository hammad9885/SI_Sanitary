import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { Field, Modal, Toggle } from '@/components/Ui';
import type { ContentPage, SharedProps } from '@/types';

type Props = SharedProps & { pages: ContentPage[] };

type Values = {
    title: string;
    slug: string;
    body: string;
    meta_description: string;
    sort_order: string;
    is_active: boolean;
    show_in_footer: boolean;
};

const blank: Values = { title: '', slug: '', body: '', meta_description: '', sort_order: '0', is_active: true, show_in_footer: true };

export default function Pages({ pages }: Props) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<ContentPage | null>(null);
    const [confirm, setConfirm] = useState<ContentPage | null>(null);
    const form = useForm<Values>(blank);

    const create = () => { setEditing(null); form.setData(blank); form.clearErrors(); setOpen(true); };
    const edit = (page: ContentPage) => {
        setEditing(page);
        form.setData({
            title: page.title,
            slug: page.slug,
            body: page.body || '',
            meta_description: page.meta_description || '',
            sort_order: String(page.sort_order),
            is_active: page.is_active,
            show_in_footer: page.show_in_footer,
        });
        form.clearErrors();
        setOpen(true);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = { preserveScroll: true, onSuccess: () => setOpen(false) };
        if (editing) form.put(`/AuthAdmin/pages/${editing.id}`, options);
        else form.post('/AuthAdmin/pages', options);
    };

    return (
        <AdminLayout
            title="Pages"
            description="Write and edit the informational pages linked from your menu and footer."
            actions={<button type="button" onClick={create} className="btn btn-dark btn-sm">+ New page</button>}
        >
            <Head title="Pages" />

            <div className="admin-card overflow-x-auto">
                <table className="admin-table">
                    <thead><tr><th>Title</th><th>URL</th><th>Status</th><th>Footer</th><th className="text-right">Actions</th></tr></thead>
                    <tbody>
                        {pages.length === 0 && <tr><td colSpan={5} className="py-10 text-center text-neutral-400">No pages yet.</td></tr>}
                        {pages.map((page) => (
                            <tr key={page.id}>
                                <td className="font-medium">{page.title}</td>
                                <td><Link href={`/pages/${page.slug}`} className="text-neutral-500 link-underline">/pages/{page.slug}</Link></td>
                                <td><span className={`text-[10px] tracking-wider uppercase ${page.is_active ? 'text-green-700' : 'text-neutral-400'}`}>{page.is_active ? 'Active' : 'Hidden'}</span></td>
                                <td>{page.show_in_footer ? 'Yes' : 'No'}</td>
                                <td>
                                    <div className="flex justify-end gap-2">
                                        <button type="button" onClick={() => edit(page)} className="border border-neutral-300 px-3 py-1.5 text-[10px] tracking-wider uppercase hover:border-ink">Edit</button>
                                        <button type="button" onClick={() => setConfirm(page)} className="border border-neutral-300 px-3 py-1.5 text-[10px] tracking-wider uppercase text-red-700 hover:border-red-700">Delete</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit page' : 'New page'} wide>
                <form onSubmit={submit} className="space-y-5">
                    <div className="grid gap-5 md:grid-cols-2">
                        <Field label="Page title" error={form.errors.title}>
                            <input className="field" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} />
                        </Field>
                        <Field label="URL slug" error={form.errors.slug} hint="e.g. shipping — keep the same to preserve links.">
                            <input className="field" value={form.data.slug} onChange={(e) => form.setData('slug', e.target.value)} placeholder="shipping" />
                        </Field>
                    </div>
                    <Field label="Page content" hint="HTML allowed: <h2>, <p>, <ul>, <li>, <strong>, <a> etc.">
                        <textarea className="field min-h-72 font-mono text-xs leading-6" value={form.data.body} onChange={(e) => form.setData('body', e.target.value)} />
                    </Field>
                    <Field label="Meta description (optional)">
                        <input className="field" value={form.data.meta_description} onChange={(e) => form.setData('meta_description', e.target.value)} />
                    </Field>
                    <Field label="Sort order">
                        <input type="number" className="field w-32" value={form.data.sort_order} onChange={(e) => form.setData('sort_order', e.target.value)} />
                    </Field>
                    <div className="flex flex-wrap gap-6 border-t border-neutral-200 pt-5">
                        <Toggle label="Active" checked={form.data.is_active} onChange={(value) => form.setData('is_active', value)} />
                        <Toggle label="Show in footer" checked={form.data.show_in_footer} onChange={(value) => form.setData('show_in_footer', value)} />
                    </div>
                    <div className="flex justify-end gap-3 border-t border-neutral-200 pt-5">
                        <button type="button" onClick={() => setOpen(false)} className="btn btn-outline btn-sm">Cancel</button>
                        <button type="submit" disabled={form.processing} className="btn btn-dark btn-sm disabled:opacity-50">{editing ? 'Save changes' : 'Create page'}</button>
                    </div>
                </form>
            </Modal>

            <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Delete page">
                <p className="text-sm text-neutral-600">Delete <strong>{confirm?.title}</strong>? Links to this page will stop working.</p>
                <div className="mt-6 flex justify-end gap-3">
                    <button type="button" onClick={() => setConfirm(null)} className="btn btn-outline btn-sm">Cancel</button>
                    <button type="button" onClick={() => { if (confirm) router.delete(`/AuthAdmin/pages/${confirm.id}`, { preserveScroll: true }); setConfirm(null); }} className="btn btn-dark btn-sm">Delete</button>
                </div>
            </Modal>
        </AdminLayout>
    );
}
