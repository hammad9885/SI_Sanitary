import { Head, router, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { Field, Modal, Toggle } from '@/components/Ui';
import type { Category, SharedProps } from '@/types';

type Props = SharedProps & { categories: (Category & { products_count: number })[] };

type Values = {
    name: string;
    slug: string;
    description: string;
    sort_order: string;
    is_active: boolean;
    image: File | null;
};

const blank: Values = { name: '', slug: '', description: '', sort_order: '0', is_active: true, image: null };

export default function Categories({ categories }: Props) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Category | null>(null);
    const [confirm, setConfirm] = useState<Category | null>(null);
    const form = useForm<Values>(blank);

    const create = () => {
        setEditing(null);
        form.setData(blank);
        form.clearErrors();
        setOpen(true);
    };

    const edit = (category: Category) => {
        setEditing(category);
        form.setData({
            name: category.name,
            slug: category.slug,
            description: category.description || '',
            sort_order: String(category.sort_order),
            is_active: category.is_active,
            image: null,
        });
        form.clearErrors();
        setOpen(true);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = { preserveScroll: true, onSuccess: () => setOpen(false) };
        if (editing) {
            form.put(`/AuthAdmin/categories/${editing.id}`, options);
        } else {
            form.post('/AuthAdmin/categories', options);
        }
    };

    return (
        <AdminLayout
            title="Categories"
            description="Organise your catalogue. Categories appear in the shop filters and footer."
            actions={<button type="button" onClick={create} className="btn btn-dark btn-sm">+ New category</button>}
        >
            <Head title="Categories" />

            <div className="admin-card overflow-x-auto">
                <table className="admin-table">
                    <thead>
                        <tr><th>Image</th><th>Name</th><th>Slug</th><th>Products</th><th>Status</th><th className="text-right">Actions</th></tr>
                    </thead>
                    <tbody>
                        {categories.length === 0 && <tr><td colSpan={6} className="py-10 text-center text-neutral-400">No categories yet.</td></tr>}
                        {categories.map((category) => (
                            <tr key={category.id}>
                                <td><img src={category.image_url} alt="" className="h-12 w-12 border border-neutral-200 object-cover" /></td>
                                <td><p className="font-medium">{category.name}</p><p className="mt-0.5 max-w-xs truncate text-[11px] text-neutral-400">{category.description}</p></td>
                                <td className="text-neutral-500">/{category.slug}</td>
                                <td>{category.products_count}</td>
                                <td><span className={`text-[10px] tracking-wider uppercase ${category.is_active ? 'text-green-700' : 'text-neutral-400'}`}>{category.is_active ? 'Active' : 'Hidden'}</span></td>
                                <td>
                                    <div className="flex justify-end gap-2">
                                        <button type="button" onClick={() => edit(category)} className="border border-neutral-300 px-3 py-1.5 text-[10px] tracking-wider uppercase hover:border-ink">Edit</button>
                                        <button type="button" onClick={() => setConfirm(category)} className="border border-neutral-300 px-3 py-1.5 text-[10px] tracking-wider uppercase text-red-700 hover:border-red-700">Delete</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit category' : 'New category'}>
                <form onSubmit={submit} className="space-y-5">
                    <div className="grid gap-5 md:grid-cols-2">
                        <Field label="Name" error={form.errors.name}>
                            <input className="field" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} placeholder="e.g. Basins" />
                        </Field>
                        <Field label="Slug" error={form.errors.slug} hint="Auto-generated from name if left empty.">
                            <input className="field" value={form.data.slug} onChange={(e) => form.setData('slug', e.target.value)} placeholder="basins" />
                        </Field>
                        <div className="md:col-span-2">
                            <Field label="Description" error={form.errors.description}>
                                <textarea className="field min-h-20" value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} />
                            </Field>
                        </div>
                        <Field label="Image" error={form.errors.image} hint={editing ? 'Leave empty to keep the current image.' : 'Recommended square image.'}>
                            <input type="file" accept="image/*" className="field" onChange={(e) => form.setData('image', e.target.files?.[0] || null)} />
                        </Field>
                        <Field label="Sort order">
                            <input type="number" className="field" value={form.data.sort_order} onChange={(e) => form.setData('sort_order', e.target.value)} />
                        </Field>
                    </div>
                    <Toggle label="Active (visible on website)" checked={form.data.is_active} onChange={(value) => form.setData('is_active', value)} />
                    <div className="flex justify-end gap-3 border-t border-neutral-200 pt-5">
                        <button type="button" onClick={() => setOpen(false)} className="btn btn-outline btn-sm">Cancel</button>
                        <button type="submit" disabled={form.processing} className="btn btn-dark btn-sm disabled:opacity-50">{editing ? 'Save changes' : 'Create category'}</button>
                    </div>
                </form>
            </Modal>

            <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Delete category">
                <p className="text-sm text-neutral-600">Delete <strong>{confirm?.name}</strong>? Products in this category will remain but become uncategorised.</p>
                <div className="mt-6 flex justify-end gap-3">
                    <button type="button" onClick={() => setConfirm(null)} className="btn btn-outline btn-sm">Cancel</button>
                    <button type="button" onClick={() => { if (confirm) router.delete(`/AuthAdmin/categories/${confirm.id}`, { preserveScroll: true }); setConfirm(null); }} className="btn btn-dark btn-sm">Delete</button>
                </div>
            </Modal>
        </AdminLayout>
    );
}
