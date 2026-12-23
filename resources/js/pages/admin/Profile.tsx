import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/components/AdminLayout';
import { Field } from '@/components/Ui';

type Props = { admin: { name: string; email: string } };

export default function Profile({ admin }: Props) {
    const form = useForm({ name: admin.name, email: admin.email, current_password: '', password: '', password_confirmation: '' });

    return (
        <AdminLayout title="Profile" description="Update the admin account details and password.">
            <Head title="Profile" />

            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    form.put('/AuthAdmin/profile', {
                        preserveScroll: true,
                        onSuccess: () => {
                            form.setData('current_password', '');
                            form.setData('password', '');
                            form.setData('password_confirmation', '');
                        },
                    });
                }}
                className="admin-card max-w-2xl space-y-5 p-6"
            >
                <Field label="Name" error={form.errors.name}>
                    <input className="field" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                </Field>
                <Field label="Email" error={form.errors.email}>
                    <input type="email" className="field" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                </Field>
                <div className="border-t border-neutral-200 pt-5">
                    <p className="eyebrow mb-4 text-neutral-400">Change password (optional)</p>
                    <div className="grid gap-5 md:grid-cols-2">
                        <Field label="Current password" error={form.errors.current_password}>
                            <input type="password" className="field" value={form.data.current_password} onChange={(e) => form.setData('current_password', e.target.value)} />
                        </Field>
                        <Field label="New password" error={form.errors.password}>
                            <input type="password" className="field" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} />
                        </Field>
                        <Field label="Confirm password">
                            <input type="password" className="field" value={form.data.password_confirmation} onChange={(e) => form.setData('password_confirmation', e.target.value)} />
                        </Field>
                    </div>
                </div>
                <button type="submit" disabled={form.processing} className="btn btn-dark btn-sm disabled:opacity-50">Save profile</button>
            </form>
        </AdminLayout>
    );
}
