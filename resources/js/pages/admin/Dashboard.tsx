import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/components/AdminLayout';
import { StatusPill } from '@/components/Ui';
import { formatMoney } from '@/lib/cart';
import type { Inquiry, Order, SharedProps } from '@/types';

type Props = SharedProps & {
    stats: { products: number; categories: number; orders: number; revenue: number; unread: number; pending: number };
    recentOrders: Order[];
    recentInquiries: Inquiry[];
    lowStock: Array<{ id: number; name: string; stock: number }>;
    adminName: string;
};

export default function Dashboard({ stats, recentOrders, recentInquiries, lowStock, adminName, site }: Props) {
    const cards = [
        ['Products', stats.products, '/AuthAdmin/products'],
        ['Categories', stats.categories, '/AuthAdmin/categories'],
        ['Orders', stats.orders, '/AuthAdmin/orders'],
        ['Revenue', formatMoney(stats.revenue, site.currency || 'PKR'), '/AuthAdmin/orders'],
        ['Pending orders', stats.pending, '/AuthAdmin/orders?status=pending'],
        ['Unread messages', stats.unread, '/AuthAdmin/inquiries'],
    ] as const;

    return (
        <AdminLayout title="Dashboard" description={`Welcome back, ${adminName}. Here is what is happening on your site.`}>
            <Head title="Dashboard" />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {cards.map(([label, value, href]) => (
                    <Link key={label} href={href} className="admin-card group p-5 transition-shadow hover:shadow-md">
                        <p className="eyebrow text-neutral-400">{label}</p>
                        <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
                        <p className="mt-4 text-[10px] tracking-wider text-neutral-400 uppercase transition-colors group-hover:text-ink">Manage →</p>
                    </Link>
                ))}
            </div>

            <div className="mt-8 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
                <section className="admin-card">
                    <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
                        <h2 className="text-sm font-semibold">Recent orders</h2>
                        <Link href="/AuthAdmin/orders" className="text-[10px] font-semibold tracking-wider uppercase link-underline">View all</Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="admin-table">
                            <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
                            <tbody>
                                {recentOrders.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-neutral-400">No orders yet.</td></tr>}
                                {recentOrders.map((order) => (
                                    <tr key={order.id}>
                                        <td><Link href={`/AuthAdmin/orders/${order.id}`} className="font-medium link-underline">{order.order_number}</Link></td>
                                        <td>{order.customer_name}</td>
                                        <td>{formatMoney(order.total, site.currency || 'PKR')}</td>
                                        <td><StatusPill status={order.status} /></td>
                                        <td className="text-neutral-400">{new Date(order.created_at).toLocaleDateString('en-GB')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <div className="space-y-6">
                    <section className="admin-card">
                        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
                            <h2 className="text-sm font-semibold">Latest messages</h2>
                            <Link href="/AuthAdmin/inquiries" className="text-[10px] font-semibold tracking-wider uppercase link-underline">View all</Link>
                        </div>
                        <div className="divide-y divide-neutral-100">
                            {recentInquiries.length === 0 && <p className="px-5 py-8 text-center text-xs text-neutral-400">No messages yet.</p>}
                            {recentInquiries.map((item) => (
                                <div key={item.id} className="px-5 py-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-xs font-semibold">{item.name} {!item.is_read && <span className="ml-1 text-[9px] text-amber-700">NEW</span>}</p>
                                        <span className="text-[10px] text-neutral-400">{new Date(item.created_at).toLocaleDateString('en-GB')}</span>
                                    </div>
                                    <p className="mt-1 truncate text-xs text-neutral-500">{item.subject || item.message}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="admin-card">
                        <div className="border-b border-neutral-200 px-5 py-4">
                            <h2 className="text-sm font-semibold">Low stock</h2>
                        </div>
                        <div className="divide-y divide-neutral-100">
                            {lowStock.length === 0 && <p className="px-5 py-8 text-center text-xs text-neutral-400">All products are well stocked.</p>}
                            {lowStock.map((item) => (
                                <Link key={item.id} href="/AuthAdmin/products" className="flex items-center justify-between px-5 py-3 text-xs hover:bg-neutral-50">
                                    <span className="truncate">{item.name}</span>
                                    <span className="ml-3 font-semibold text-amber-700">{item.stock} left</span>
                                </Link>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </AdminLayout>
    );
}
