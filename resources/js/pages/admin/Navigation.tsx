import { Head, router, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { Field, Modal, Toggle } from '@/components/Ui';
import type { NavItem, SharedProps } from '@/types';

type Props = SharedProps & { items: NavItem[]; options: Array<{ id: number; label: string; parent_id: number | null }> };

type FormValues = {
    label: string;
    href: string;
    parent_id: string;
    icon: string;
    badge: string;
    sort_order: string;
    is_active: boolean;
    open_new_tab: boolean;
};

const blank: FormValues = {
    label: '', href: '/', parent_id: '', icon: '', badge: '', sort_order: '0', is_active: true, open_new_tab: false,
};

export default function Navigation({ items, options }: Props) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<NavItem | null>(null);
    const [confirmDelete, setConfirmDelete] = useState<NavItem | null>(null);
    const form = useForm<FormValues>(blank);

    const create = () => {
        setEditing(null);
        form.setData(blank);
        form.clearErrors();
        setOpen(true);
    };

    const edit = (item: NavItem) => {
        setEditing(item);
        form.setData({
            label: item.label,
            href: item.href,
            parent_id: item.parent_id ? String(item.parent_id) : '',
            icon: item.icon || '',
            badge: item.badge || '',
            sort_order: String(item.sort_order),
            is_active: item.is_active,
            open_new_tab: item.open_new_tab,
        });
        form.clearErrors();
        setOpen(true);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const payload = {
            ...form.data,
            parent_id: form.data.parent_id ? Number(form.data.parent_id) : null,
            sort_order: Number(form.data.sort_order || 0),
        };

        form.transform(() => payload);

        if (editing) {
            form.put(`/AuthAdmin/navigation/${editing.id}`, {
                preserveScroll: true,
                onSuccess: () => setOpen(false),
            });
        } else {
            form.post('/AuthAdmin/navigation', {
                preserveScroll: true,
                onSuccess: () => setOpen(false),
            });
        }
    };

    const move = (item: NavItem, direction: 'up' | 'down') => {
        router.post(`/AuthAdmin/navigation/reorder/${item.id}`, { direction }, { preserveScroll: true });
    };

    const parents = options.filter((option) => option.parent_id === null && option.id !== editing?.id);

    const row = (item: NavItem, child = false) => (
        <div key={item.id} className={`flex flex-wrap items-center gap-3 px-4 py-3 ${child ? 'border-l-2 border-neutral-300 pl-10' : ''}`}>
            <div className="flex flex-col gap-0.5">
                <button type="button" onClick={() => move(item, 'up')} className="text-[10px] leading-none text-neutral-400 hover:text-ink" aria-label="Move up">▲</button>
                <button type="button" onClick={() => move(item, 'down')} className="text-[10px] leading-none text-neutral-400 hover:text-ink" aria-label="Move down">▼</button>
            </div>
            <div className="min-w-40 flex-1">
                <p className={`text-sm ${child ? '' : 'font-semibold'}`}>
                    {child && <span className="mr-2 text-neutral-300">└</span>}{item.label}
                </p>
                <p className="text-[11px] text-neutral-400">{item.href}</p>
            </div>
            {item.badge && <span className="bg-ink px-2 py-1 text-[9px] tracking-wider text-white uppercase">{item.badge}</span>}
            <span className={`text-[10px] tracking-wider uppercase ${item.is_active ? 'text-green-700' : 'text-neutral-400'}`}>
                {item.is_active ? 'Visible' : 'Hidden'}
            </span>
            <button type="button" onClick={() => edit(item)} className="border border-neutral-300 px-3 py-1.5 text-[10px] tracking-wider uppercase hover:border-ink">Edit</button>
            <button type="button" onClick={() => setConfirmDelete(item)} className="border border-neutral-300 px-3 py-1.5 text-[10px] tracking-wider uppercase text-red-700 hover:border-red-700">Delete</button>
        </div>
    );

    return (
        <AdminLayout
            title="Menu & Navigation"
            description="Add, edit, reorder or remove any navbar link and its submenu. Changes appear on the site immediately."
            actions={<button type="button" onClick={create} className="btn btn-dark btn-sm">+ Add menu item</button>}
        >
            <Head title="Navigation" />

            <div className="admin-card divide-y divide-neutral-100">
                <div className="hidden grid-cols-[60px_1fr_100px_120px] gap-3 bg-neutral-50 px-4 py-3 text-[10px] font-semibold tracking-wider text-neutral-500 uppercase md:grid">
                    <span>Order</span><span>Item</span><span>Status</span><span className="text-right">Actions</span>
                </div>
                {items.length === 0 && <p className="px-5 py-12 text-center text-sm text-neutral-400">No menu items yet. Add your first link.</p>}
                {items.map((item) => (
                    <div key={item.id}>
                        {row(item)}
                        {item.children.map((child) => <div key={child.id} className="border-t border-neutral-100">{row(child, true)}</div>)}
                    </div>
                ))}
            </div>

            <p className="mt-4 text-[11px] leading-5 text-neutral-400">
                Use ▲ / ▼ to change position. A submenu belongs to the item above it. Hidden items stay saved but do not appear on the website.
            </p>

            <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit menu item' : 'Add menu item'}>
                <form onSubmit={submit} className="space-y-5">
                    <div className="grid gap-5 md:grid-cols-2">
                        <Field label="Label" error={form.errors.label}>
                            <input className="field" value={form.data.label} onChange={(e) => form.setData('label', e.target.value)} placeholder="e.g. Collection" />
                        </Field>
                        <Field label="Link (URL)" error={form.errors.href} hint="Use / for home, /shop, /category/slug or a full external URL.">
                            <input className="field" value={form.data.href} onChange={(e) => form.setData('href', e.target.value)} placeholder="/shop" />
                        </Field>
                        <Field label="Parent item" error={form.errors.parent_id} hint="Leave empty for a top-level link.">
                            <select className="field" value={form.data.parent_id} onChange={(e) => form.setData('parent_id', e.target.value)}>
                                <option value="">— Top level —</option>
                                {parents.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
                            </select>
                        </Field>
                        <Field label="Sort order" error={form.errors.sort_order}>
                            <input type="number" className="field" value={form.data.sort_order} onChange={(e) => form.setData('sort_order', e.target.value)} />
                        </Field>
                        <Field label="Badge (optional)">
                            <input className="field" value={form.data.badge} onChange={(e) => form.setData('badge', e.target.value)} placeholder="New" />
                        </Field>
                        <Field label="Icon name (optional)">
                            <input className="field" value={form.data.icon} onChange={(e) => form.setData('icon', e.target.value)} placeholder="sparkles" />
                        </Field>
                    </div>
                    <div className="flex flex-wrap gap-6 border-t border-neutral-200 pt-5">
                        <Toggle label="Visible on website" checked={form.data.is_active} onChange={(value) => form.setData('is_active', value)} />
                        <Toggle label="Open in new tab" checked={form.data.open_new_tab} onChange={(value) => form.setData('open_new_tab', value)} />
                    </div>
                    <div className="flex justify-end gap-3 border-t border-neutral-200 pt-5">
                        <button type="button" onClick={() => setOpen(false)} className="btn btn-outline btn-sm">Cancel</button>
                        <button type="submit" disabled={form.processing} className="btn btn-dark btn-sm disabled:opacity-50">
                            {editing ? 'Save changes' : 'Add item'}
                        </button>
                    </div>
                </form>
            </Modal>

            <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete menu item">
                <p className="text-sm text-neutral-600">
                    Remove <strong>{confirmDelete?.label}</strong>{confirmDelete?.children.length ? ' and all of its submenu items' : ''}? This cannot be undone.
                </p>
                <div className="mt-6 flex justify-end gap-3">
                    <button type="button" onClick={() => setConfirmDelete(null)} className="btn btn-outline btn-sm">Cancel</button>
                    <button
                        type="button"
                        onClick={() => {
                            if (confirmDelete) router.delete(`/AuthAdmin/navigation/${confirmDelete.id}`, { preserveScroll: true });
                            setConfirmDelete(null);
                        }}
                        className="btn btn-dark btn-sm"
                    >
                        Delete
                    </button>
                </div>
            </Modal>
        </AdminLayout>
    );
}
