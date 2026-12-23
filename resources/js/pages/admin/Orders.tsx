import { Head, Link, router, useForm } from '@inertiajs/react';
import { useEffect, useState, type FormEvent } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { StatusPill } from '@/components/Ui';
import { formatMoney } from '@/lib/cart';
import type { Order, Paginated, SharedProps } from '@/types';

type Props = SharedProps & {
    orders: Paginated<Order>;
    statuses: string[];
    filters: { status: string; q: string };
};

export default function Orders({ orders, statuses, filters, site }: Props) {
    const [status, setStatus] = useState(filters.status);
    const [search, setSearch] = useState(filters.q);
    const [editing, setEditing] = useState<Order | null>(null);
    const form = useForm({ status: 'pending' });

    useEffect(() => setStatus(filters.status), [filters.status]);
    useEffect(() => setSearch(filters.q), [filters.q]);

    const filter = (next: { status?: string; q?: string }) => {
        router.get('/AuthAdmin/orders', { status: next.status ?? status, q: next.q ?? search }, { preserveState: true, preserveScroll: true });
    };

    const openStatus = (order: Order) => {
        setEditing(order);
        form.setData('status', order.status);
        form.clearErrors();
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!editing) return;
        form.put(`/AuthAdmin/orders/${editing.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditing(null),
        });
    };

    return (
        <AdminLayout title="Orders" description="Track orders and update their status.">
            <Head title="Orders" />

            <div className="mb-5 flex flex-wrap gap-3">
                <form onSubmit={(e) => { e.preventDefault(); filter({ q: search }); }} className="flex gap-2">
                    <input className="field w-56" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Order no, name, email..." />
                    <button className="btn btn-dark btn-sm" type="submit">Search</button>
                </form>
                <select className="field w-48" value={status} onChange={(e) => { setStatus(e.target.value); filter({ status: e.target.value }); }}>
                    <option value="">All statuses</option>
                    {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
            </div>

            <div className="admin-card overflow-x-auto">
                <table className="admin-table">
                    <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
                    <tbody>
                        {orders.data.length === 0 && <tr><td colSpan={6} className="py-10 text-center text-neutral-400">No orders found.</td></tr>}
                        {orders.data.map((order) => (
                            <tr key={order.id}>
                                <td className="font-medium">{order.order_number}</td>
                                <td><p>{order.customer_name}</p><p className="text-[11px] text-neutral-400">{order.email}</p></td>
                                <td className="text-neutral-500">{new Date(order.created_at).toLocaleDateString('en-GB')}</td>
                                <td>{formatMoney(order.total, site.currency || 'PKR')}</td>
                                <td><StatusPill status={order.status} /></td>
                                <td>
                                    <div className="flex justify-end gap-2">
                                        <Link href={`/AuthAdmin/orders/${order.id}`} className="border border-neutral-300 px-3 py-1.5 text-[10px] tracking-wider uppercase hover:border-ink">View</Link>
                                        <button type="button" onClick={() => openStatus(order)} className="border border-neutral-300 px-3 py-1.5 text-[10px] tracking-wider uppercase hover:border-ink">Status</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {orders.last_page > 1 && (
                <div className="mt-5 flex gap-1.5">
                    {orders.links.map((link, index) => link.url ? (
                        <button key={index} type="button" onClick={() => router.get(link.url!, {}, { preserveState: true })} className="pagination-link" aria-current={link.active ? 'page' : undefined} dangerouslySetInnerHTML={{ __html: link.label }} />
                    ) : <span key={index} className="pagination-link text-neutral-300" dangerouslySetInnerHTML={{ __html: link.label }} />)}
                </div>
            )}

            {editing && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" onMouseDown={() => setEditing(null)}>
                    <form onSubmit={submit} onMouseDown={(e) => e.stopPropagation()} className="w-full max-w-md bg-white p-6">
                        <h3 className="text-sm font-semibold">Update order status</h3>
                        <p className="mt-1 text-xs text-neutral-400">{editing.order_number}</p>
                        <div className="mt-5">
                            <label className="field-label">Status</label>
                            <select className="field" value={form.data.status} onChange={(e) => form.setData('status', e.target.value)}>
                                {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
                            </select>
                        </div>
                        <div className="mt-6 flex justify-end gap-3">
                            <button type="button" onClick={() => setEditing(null)} className="btn btn-outline btn-sm">Cancel</button>
                            <button type="submit" disabled={form.processing} className="btn btn-dark btn-sm">Save</button>
                        </div>
                    </form>
                </div>
            )}
        </AdminLayout>
    );
}
