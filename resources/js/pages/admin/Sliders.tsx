import { Head, router, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { Field, Modal, Toggle } from '@/components/Ui';
import type { SharedProps, Slider } from '@/types';

type Props = SharedProps & { sliders: Slider[] };

type Values = {
    title: string;
    subtitle: string;
    description: string;
    cta_text: string;
    cta_link: string;
    sort_order: string;
    is_active: boolean;
    image: File | null;
};

const blank: Values = { title: '', subtitle: '', description: '', cta_text: '', cta_link: '/shop', sort_order: '0', is_active: true, image: null };

export default function Sliders({ sliders }: Props) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Slider | null>(null);
    const [confirm, setConfirm] = useState<Slider | null>(null);
    const form = useForm<Values>(blank);

    const create = () => {
        setEditing(null); form.setData(blank); form.clearErrors(); setOpen(true);
    };

    const edit = (slider: Slider) => {
        setEditing(slider);
        form.setData({
            title: slider.title,
            subtitle: slider.subtitle || '',
            description: slider.description || '',
            cta_text: slider.cta_text || '',
            cta_link: slider.cta_link,
            sort_order: String(slider.sort_order),
            is_active: slider.is_active,
            image: null,
        });
        form.clearErrors();
        setOpen(true);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = { preserveScroll: true, onSuccess: () => setOpen(false) };
        if (editing) form.put(`/AuthAdmin/sliders/${editing.id}`, options);
        else form.post('/AuthAdmin/sliders', options);
    };

    return (
        <AdminLayout
            title="Hero Sliders"
            description="Control the large slides on your home page: headline, text, button, image and visibility."
            actions={<button type="button" onClick={create} className="btn btn-dark btn-sm">+ Add slide</button>}
        >
            <Head title="Hero sliders" />

            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {sliders.map((slider) => (
                    <div key={slider.id} className="admin-card overflow-hidden">
                        <div className="relative aspect-[16/9] bg-neutral-100">
                            <img src={slider.image_url} alt="" className="h-full w-full object-cover" />
                            <span className={`absolute top-3 right-3 px-2 py-1 text-[9px] tracking-wider uppercase ${slider.is_active ? 'bg-ink text-white' : 'bg-white text-neutral-500'}`}>
                                {slider.is_active ? 'Visible' : 'Hidden'}
                            </span>
                        </div>
                        <div className="p-5">
                            <p className="eyebrow text-neutral-400">{slider.subtitle}</p>
                            <h3 className="mt-2 text-lg font-semibold tracking-tight">{slider.title}</h3>
                            <p className="mt-2 line-clamp-2 text-xs leading-6 text-neutral-500">{slider.description}</p>
                            <div className="mt-5 flex gap-2">
                                <button type="button" onClick={() => edit(slider)} className="btn btn-outline btn-sm flex-1">Edit</button>
                                <button type="button" onClick={() => setConfirm(slider)} className="btn btn-outline btn-sm text-red-700">Delete</button>
                            </div>
                        </div>
                    </div>
                ))}
                {sliders.length === 0 && <p className="text-sm text-neutral-400">No slides yet. Add one to fill the home page hero.</p>}
            </div>

            <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit slide' : 'Add slide'}>
                <form onSubmit={submit} className="space-y-5">
                    <Field label="Headline" error={form.errors.title}>
                        <input className="field" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} />
                    </Field>
                    <div className="grid gap-5 md:grid-cols-2">
                        <Field label="Eyebrow / subtitle">
                            <input className="field" value={form.data.subtitle} onChange={(e) => form.setData('subtitle', e.target.value)} />
                        </Field>
                        <Field label="Sort order">
                            <input type="number" className="field" value={form.data.sort_order} onChange={(e) => form.setData('sort_order', e.target.value)} />
                        </Field>
                    </div>
                    <Field label="Description">
                        <textarea className="field min-h-24" value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} />
                    </Field>
                    <div className="grid gap-5 md:grid-cols-2">
                        <Field label="Button label">
                            <input className="field" value={form.data.cta_text} onChange={(e) => form.setData('cta_text', e.target.value)} placeholder="Shop now" />
                        </Field>
                        <Field label="Button link">
                            <input className="field" value={form.data.cta_link} onChange={(e) => form.setData('cta_link', e.target.value)} placeholder="/shop" />
                        </Field>
                    </div>
                    <Field label="Slide image" hint={editing ? 'Leave empty to keep the current image.' : 'A wide image works best.'}>
                        <input type="file" accept="image/*" className="field" onChange={(e) => form.setData('image', e.target.files?.[0] || null)} />
                    </Field>
                    <Toggle label="Active (shown in rotation)" checked={form.data.is_active} onChange={(value) => form.setData('is_active', value)} />
                    <div className="flex justify-end gap-3 border-t border-neutral-200 pt-5">
                        <button type="button" onClick={() => setOpen(false)} className="btn btn-outline btn-sm">Cancel</button>
                        <button type="submit" disabled={form.processing} className="btn btn-dark btn-sm disabled:opacity-50">{editing ? 'Save changes' : 'Add slide'}</button>
                    </div>
                </form>
            </Modal>

            <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Delete slide">
                <p className="text-sm text-neutral-600">Delete the slide <strong>{confirm?.title}</strong>?</p>
                <div className="mt-6 flex justify-end gap-3">
                    <button type="button" onClick={() => setConfirm(null)} className="btn btn-outline btn-sm">Cancel</button>
                    <button type="button" onClick={() => { if (confirm) router.delete(`/AuthAdmin/sliders/${confirm.id}`, { preserveScroll: true }); setConfirm(null); }} className="btn btn-dark btn-sm">Delete</button>
                </div>
            </Modal>
        </AdminLayout>
    );
}
