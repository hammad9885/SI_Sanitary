import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/components/AdminLayout';
import { Field } from '@/components/Ui';
import type { SharedProps } from '@/types';

type NotificationLog = {
    id: number;
    channel: string;
    event: string;
    recipient: string;
    subject: string | null;
    message: string;
    status: string;
    url: string | null;
    created_at: string;
};

type Props = SharedProps & {
    settings: Record<string, string>;
    logs: NotificationLog[];
    whatsappUrl: string;
    recipientEmail: string;
};

const toggles = [
    { key: 'notify_login', label: 'Customer login notifications' },
    { key: 'notify_register', label: 'New customer registration notifications' },
    { key: 'notify_order', label: 'Order details notifications (complete order)' },
    { key: 'notify_inquiry', label: 'Contact form inquiry notifications' },
    { key: 'notify_admin_login', label: 'Admin login notifications' },
];

export default function WhatsAppSettings({ settings, logs, whatsappUrl, recipientEmail }: Props) {
    const initial: Record<string, string> = {
        whatsapp_number: settings.whatsapp_number || '',
        notification_email: settings.notification_email || recipientEmail || 'irfantradersofficial@gmail.com',
        whatsapp_api_token: settings.whatsapp_api_token || '',
        whatsapp_phone_number_id: settings.whatsapp_phone_number_id || '',
        ...Object.fromEntries(toggles.map((t) => [t.key, settings[t.key] ?? '1'])),
    };
    const form = useForm<Record<string, string>>(initial);

    return (
        <AdminLayout
            title="WhatsApp"
            description="Set the single WhatsApp number used across the website and send complete store activity to email and WhatsApp."
            actions={
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => router.post('/AuthAdmin/whatsapp/test', {}, { preserveScroll: true })}
                        className="btn btn-outline btn-sm"
                    >
                        Send test
                    </button>
                    <button type="submit" form="whatsapp-form" disabled={form.processing} className="btn btn-dark btn-sm disabled:opacity-50">
                        Save WhatsApp
                    </button>
                </div>
            }
        >
            <Head title="WhatsApp" />

            <form
                id="whatsapp-form"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.put('/AuthAdmin/whatsapp', { preserveScroll: true });
                }}
                className="space-y-6"
            >
                <section className="admin-card p-6">
                    <div className="mb-6 border-b border-neutral-200 pb-4">
                        <h2 className="text-sm font-semibold tracking-tight">WhatsApp number & owner email</h2>
                        <p className="mt-1 text-xs leading-5 text-neutral-500">
                            This number is used everywhere on the website where WhatsApp appears (footer icon, floating WhatsApp button and header icon).
                            Complete login, order and inquiry details are sent to the email below and to this WhatsApp number.
                        </p>
                    </div>
                    <div className="grid gap-5 md:grid-cols-2">
                        <Field label="WhatsApp number (with country code)" error={form.errors.whatsapp_number} hint="Example: +92 300 1234567">
                            <input
                                type="text"
                                className="field"
                                value={form.data.whatsapp_number}
                                onChange={(e) => form.setData('whatsapp_number', e.target.value)}
                                placeholder="+92 300 1234567"
                            />
                        </Field>
                        <Field label="Owner notification email" error={form.errors.notification_email} hint="Default: irfantradersofficial@gmail.com">
                            <input
                                type="email"
                                className="field"
                                value={form.data.notification_email}
                                onChange={(e) => form.setData('notification_email', e.target.value)}
                                placeholder="irfantradersofficial@gmail.com"
                            />
                        </Field>
                        {whatsappUrl && (
                            <div className="md:col-span-2 border border-line bg-smoke px-4 py-3 text-xs">
                                Website WhatsApp link: <a href={whatsappUrl} target="_blank" rel="noreferrer" className="font-semibold underline">{whatsappUrl}</a>
                            </div>
                        )}
                    </div>
                </section>

                <section className="admin-card p-6">
                    <div className="mb-6 border-b border-neutral-200 pb-4">
                        <h2 className="text-sm font-semibold tracking-tight">What activity is sent</h2>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                        {toggles.map((t) => (
                            <label key={t.key} className="flex cursor-pointer items-center gap-3 border border-line bg-white px-3 py-2.5">
                                <input
                                    type="checkbox"
                                    name={t.key}
                                    value="1"
                                    checked={form.data[t.key] === '1'}
                                    onChange={(e) => form.setData(t.key, e.target.checked ? '1' : '0')}
                                    className="h-4 w-4 accent-black"
                                />
                                <span className="text-xs font-medium text-ink">{t.label}</span>
                            </label>
                        ))}
                    </div>
                </section>

                <section className="admin-card p-6">
                    <div className="mb-6 border-b border-neutral-200 pb-4">
                        <h2 className="text-sm font-semibold tracking-tight">WhatsApp Cloud API (optional, for automatic sending)</h2>
                        <p className="mt-1 text-xs leading-5 text-neutral-500">
                            Add Meta WhatsApp Cloud API credentials to deliver messages automatically. Without them, full details are saved below with a ready-to-send WhatsApp link containing the complete message.
                        </p>
                    </div>
                    <div className="grid gap-5 md:grid-cols-2">
                        <Field label="WhatsApp API token" error={form.errors.whatsapp_api_token}>
                            <input
                                type="text"
                                className="field"
                                value={form.data.whatsapp_api_token}
                                onChange={(e) => form.setData('whatsapp_api_token', e.target.value)}
                                placeholder="Meta permanent access token"
                            />
                        </Field>
                        <Field label="Phone number ID" error={form.errors.whatsapp_phone_number_id}>
                            <input
                                type="text"
                                className="field"
                                value={form.data.whatsapp_phone_number_id}
                                onChange={(e) => form.setData('whatsapp_phone_number_id', e.target.value)}
                                placeholder="Meta WhatsApp phone number ID"
                            />
                        </Field>
                    </div>
                </section>
            </form>

            <section className="admin-card p-6">
                <div className="mb-6 border-b border-neutral-200 pb-4">
                    <h2 className="text-sm font-semibold tracking-tight">Recent notifications</h2>
                    <p className="mt-1 text-xs leading-5 text-neutral-500">Complete information sent to email and WhatsApp.</p>
                </div>
                {logs.length === 0 ? (
                    <p className="text-xs text-neutral-500">No notifications yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-neutral-200 text-[10px] tracking-wider text-neutral-400 uppercase">
                                <tr>
                                    <th className="py-2 pr-4">Channel</th>
                                    <th className="py-2 pr-4">Event</th>
                                    <th className="py-2 pr-4">Recipient</th>
                                    <th className="py-2 pr-4">Status</th>
                                    <th className="py-2 pr-4">Details</th>
                                    <th className="py-2">Time</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-100">
                                {logs.map((log) => (
                                    <tr key={log.id} className="align-top">
                                        <td className="py-3 pr-4 font-medium uppercase">{log.channel}</td>
                                        <td className="py-3 pr-4">{log.event}</td>
                                        <td className="py-3 pr-4">{log.recipient}</td>
                                        <td className="py-3 pr-4">{log.status}</td>
                                        <td className="max-w-md py-3 pr-4">
                                            <p className="whitespace-pre-line text-neutral-600">{log.message}</p>
                                            {log.url && (
                                                <a href={log.url} target="_blank" rel="noreferrer" className="mt-1 inline-block font-semibold underline">
                                                    Open in WhatsApp
                                                </a>
                                            )}
                                        </td>
                                        <td className="py-3 whitespace-nowrap text-neutral-400">{log.created_at}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </AdminLayout>
    );
}
