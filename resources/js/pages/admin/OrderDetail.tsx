import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/components/AdminLayout';
import { Field, StatusPill } from '@/components/Ui';
import { formatMoney } from '@/lib/cart';
import type { Order, SharedProps } from '@/types';

type Props = SharedProps & { order: Order; statuses: string[] };

export default function OrderDetail({ order, statuses, site }: Props) {
    const form = useForm({ status: order.status });
    const currency = site.currency || 'PKR';

    return (
        <AdminLayout title={`Order ${order.order_number}`} description={`Placed on ${new Date(order.created_at).toLocaleString('en-GB')}`}>
            <Head title={order.order_number} />

            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                <div className="space-y-6">
                    <section className="admin-card">
                        <div className="border-b border-neutral-200 px-5 py-4"><h2 className="text-sm font-semibold">Items</h2></div>
                        <div className="overflow-x-auto">
                            <table className="admin-table">
                                <thead><tr><th>Item</th><th>Price</th><th>Qty</th><th className="text-right">Total</th></tr></thead>
                                <tbody>
                                    {order.items?.map((item) => (
                                        <tr key={item.id}>
                                            <td>
                                                <div className="flex items-center gap-3">
                                                    {item.image && <img src={item.image.startsWith('/') ? item.image : `/storage/${item.image}`} alt="" className="h-10 w-10 border border-neutral-200 object-cover" />}
                                                    <span className="font-medium">{item.name}</span>
                                                </div>
                                            </td>
                                            <td>{formatMoney(item.price, currency)}</td>
                                            <td>{item.quantity}</td>
                                            <td className="text-right font-semibold">{formatMoney(Number(item.price) * item.quantity, currency)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="space-y-2 border-t border-neutral-200 px-5 py-4 text-sm">
                            <div className="flex justify-between text-neutral-500"><span>Subtotal</span><span>{formatMoney(order.subtotal, currency)}</span></div>
                            <div className="flex justify-between text-neutral-500"><span>Shipping</span><span>{Number(order.shipping) === 0 ? 'Free' : formatMoney(order.shipping, currency)}</span></div>
                            <div className="flex justify-between border-t border-neutral-200 pt-2 text-base font-semibold"><span>Total</span><span>{formatMoney(order.total, currency)}</span></div>
                        </div>
                    </section>

                    <section className="admin-card p-5">
                        <h2 className="mb-4 text-sm font-semibold">Customer & delivery</h2>
                        <dl className="grid gap-4 text-sm sm:grid-cols-2">
                            {[
                                ['Name', order.customer_name],
                                ['Email', order.email],
                                ['Phone', order.phone],
                                ['City', order.city || '—'],
                                ['Postal code', order.postal_code || '—'],
                                ['Address', order.address],
                            ].map(([label, value]) => (
                                <div key={label}>
                                    <dt className="eyebrow text-neutral-400">{label}</dt>
                                    <dd className="mt-1">{value}</dd>
                                </div>
                            ))}
                        </dl>
                        {order.notes && <div className="mt-5 border-t border-neutral-200 pt-4"><p className="eyebrow text-neutral-400">Notes</p><p className="mt-1 text-sm">{order.notes}</p></div>}
                    </section>
                </div>

                <div className="space-y-6">
                    <section className="admin-card p-5">
                        <p className="eyebrow mb-3 text-neutral-400">Current status</p>
                        <StatusPill status={order.status} />
                        <form
                            onSubmit={(e) => { e.preventDefault(); form.put(`/AuthAdmin/orders/${order.id}`, { preserveScroll: true }); }}
                            className="mt-5 space-y-4"
                        >
                            <Field label="Change status">
                                <select className="field" value={form.data.status} onChange={(e) => form.setData('status', e.target.value)}>
                                    {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
                                </select>
                            </Field>
                            <button type="submit" disabled={form.processing} className="btn btn-dark btn-sm w-full">Update status</button>
                        </form>
                    </section>

                    <Link href="/AuthAdmin/orders" className="btn btn-outline btn-sm w-full">← Back to orders</Link>
                </div>
            </div>
        </AdminLayout>
    );
}
