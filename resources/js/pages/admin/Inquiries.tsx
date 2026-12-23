import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/components/AdminLayout';
import type { Inquiry, Paginated, SharedProps } from '@/types';

type Props = SharedProps & { inquiries: Paginated<Inquiry> };

export default function Inquiries({ inquiries }: Props) {
    return (
        <AdminLayout title="Messages" description="Questions sent from the contact form.">
            <Head title="Messages" />

            <div className="admin-card overflow-x-auto">
                <table className="admin-table">
                    <thead><tr><th>From</th><th>Subject</th><th>Received</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
                    <tbody>
                        {inquiries.data.length === 0 && <tr><td colSpan={5} className="py-10 text-center text-neutral-400">No messages yet.</td></tr>}
                        {inquiries.data.map((item) => (
                            <tr key={item.id} className={item.is_read ? '' : 'bg-neutral-50'}>
                                <td><p className="font-medium">{item.name} {!item.is_read && <span className="ml-1 text-[9px] text-amber-700">NEW</span>}</p><p className="text-[11px] text-neutral-400">{item.email}</p></td>
                                <td>
                                    <p className="max-w-md truncate text-sm">{item.subject || 'No subject'}</p>
                                    <p className="max-w-md truncate text-[11px] text-neutral-400">{item.message}</p>
                                </td>
                                <td className="text-neutral-500">{new Date(item.created_at).toLocaleDateString('en-GB')}</td>
                                <td><span className={`text-[10px] tracking-wider uppercase ${item.is_read ? 'text-neutral-400' : 'text-green-700'}`}>{item.is_read ? 'Read' : 'Unread'}</span></td>
                                <td>
                                    <div className="flex justify-end gap-2">
                                        {!item.is_read && (
                                            <button type="button" onClick={() => router.post(`/AuthAdmin/inquiries/${item.id}/read`, {}, { preserveScroll: true })} className="border border-neutral-300 px-3 py-1.5 text-[10px] tracking-wider uppercase hover:border-ink">Mark read</button>
                                        )}
                                        <button type="button" onClick={() => { if (window.confirm('Delete this message?')) router.delete(`/AuthAdmin/inquiries/${item.id}`, { preserveScroll: true }); }} className="border border-neutral-300 px-3 py-1.5 text-[10px] tracking-wider uppercase text-red-700 hover:border-red-700">Delete</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {inquiries.last_page > 1 && (
                <div className="mt-5 flex gap-1.5">
                    {inquiries.links.map((link, index) => link.url ? (
                        <button key={index} type="button" onClick={() => router.get(link.url!, {}, { preserveState: true })} className="pagination-link" aria-current={link.active ? 'page' : undefined} dangerouslySetInnerHTML={{ __html: link.label }} />
                    ) : <span key={index} className="pagination-link text-neutral-300" dangerouslySetInnerHTML={{ __html: link.label }} />)}
                </div>
            )}
        </AdminLayout>
    );
}
