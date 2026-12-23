import { Head, router, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { Field, Modal, Toggle } from '@/components/Ui';
import { formatMoney } from '@/lib/cart';
import type { Paginated, Product, SharedProps } from '@/types';

type Props = SharedProps & {
    products: Paginated<Product>;
    categories: Array<{ id: number; name: string }>;
    filters: { q: string };
};

type Spec = { key: string; value: string };

type Values = {
    name: string;
    category_id: string;
    short_description: string;
    description: string;
    price: string;
    compare_price: string;
    sku: string;
    stock: string;
    sort_order: string;
    is_active: boolean;
    is_featured: boolean;
    image: File | null;
    gallery: string[];
    gallery_files: File[];
    specs: Spec[];
};

const blank: Values = {
    name: '', category_id: '', short_description: '', description: '', price: '', compare_price: '',
    sku: '', stock: '0', sort_order: '0', is_active: true, is_featured: false,
    image: null, gallery: [], gallery_files: [], specs: [{ key: '', value: '' }],
};

const mediaUrl = (path: string) => path.startsWith('/') || path.startsWith('http') ? path : `/storage/${path}`;

export default function Products({ products, categories, filters, site }: Props) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Product | null>(null);
    const [confirm, setConfirm] = useState<Product | null>(null);
    const [search, setSearch] = useState(filters.q);
    const form = useForm<Values>(blank);

    const create = () => {
        setEditing(null);
        form.setData(blank);
        form.clearErrors();
        setOpen(true);
    };

    const edit = (product: Product) => {
        setEditing(product);
        form.setData({
            name: product.name,
            category_id: product.category_id ? String(product.category_id) : '',
            short_description: product.short_description || '',
            description: product.description || '',
            price: product.price,
            compare_price: product.compare_price || '',
            sku: product.sku || '',
            stock: String(product.stock),
            sort_order: String(product.sort_order),
            is_active: product.is_active,
            is_featured: product.is_featured,
            image: null,
            gallery: product.gallery || [],
            gallery_files: [],
            specs: product.specs && Object.keys(product.specs).length
                ? Object.entries(product.specs).map(([key, value]) => ({ key, value }))
                : [{ key: '', value: '' }],
        });
        form.clearErrors();
        setOpen(true);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = { preserveScroll: true, onSuccess: () => setOpen(false) };
        if (editing) form.put(`/AuthAdmin/products/${editing.id}`, options);
        else form.post('/AuthAdmin/products', options);
    };

    return (
        <AdminLayout
            title="Products"
            description="Create and manage every product in your catalogue, including images, gallery and specifications."
            actions={<button type="button" onClick={create} className="btn btn-dark btn-sm">+ New product</button>}
        >
            <Head title="Products" />

            <div className="mb-5 flex flex-wrap gap-3">
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        router.get('/AuthAdmin/products', { q: search }, { preserveState: true });
                    }}
                    className="flex w-full max-w-sm gap-2"
                >
                    <input className="field" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or SKU..." />
                    <button className="btn btn-dark btn-sm" type="submit">Search</button>
                </form>
            </div>

            <div className="admin-card overflow-x-auto">
                <table className="admin-table">
                    <thead>
                        <tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th className="text-right">Actions</th></tr>
                    </thead>
                    <tbody>
                        {products.data.length === 0 && <tr><td colSpan={6} className="py-10 text-center text-neutral-400">No products found.</td></tr>}
                        {products.data.map((product) => (
                            <tr key={product.id}>
                                <td>
                                    <div className="flex items-center gap-3">
                                        <img src={product.image_url} alt="" className="h-12 w-12 border border-neutral-200 object-cover" />
                                        <div>
                                            <p className="font-medium">{product.name}</p>
                                            <p className="text-[11px] text-neutral-400">{product.sku || '—'}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="text-neutral-500">{product.category?.name || 'Uncategorised'}</td>
                                <td>{formatMoney(product.price, site.currency || 'PKR')}</td>
                                <td className={product.stock < 10 ? 'text-amber-700' : ''}>{product.stock}</td>
                                <td>
                                    <div className="flex flex-col gap-1">
                                        <span className={`text-[10px] tracking-wider uppercase ${product.is_active ? 'text-green-700' : 'text-neutral-400'}`}>{product.is_active ? 'Active' : 'Hidden'}</span>
                                        {product.is_featured && <span className="text-[9px] tracking-wider text-neutral-500 uppercase">Featured</span>}
                                    </div>
                                </td>
                                <td>
                                    <div className="flex justify-end gap-2">
                                        <button type="button" onClick={() => edit(product)} className="border border-neutral-300 px-3 py-1.5 text-[10px] tracking-wider uppercase hover:border-ink">Edit</button>
                                        <button type="button" onClick={() => setConfirm(product)} className="border border-neutral-300 px-3 py-1.5 text-[10px] tracking-wider uppercase text-red-700 hover:border-red-700">Delete</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {products.last_page > 1 && (
                <div className="mt-5 flex gap-1.5">
                    {products.links.map((link, index) => link.url ? (
                        <button key={index} type="button" onClick={() => router.get(link.url!, {}, { preserveState: true })} className="pagination-link" aria-current={link.active ? 'page' : undefined} dangerouslySetInnerHTML={{ __html: link.label }} />
                    ) : (
                        <span key={index} className="pagination-link text-neutral-300" dangerouslySetInnerHTML={{ __html: link.label }} />
                    ))}
                </div>
            )}

            <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit product' : 'New product'} wide>
                <form onSubmit={submit} className="space-y-6">
                    <div className="grid gap-5 md:grid-cols-2">
                        <div className="md:col-span-2">
                            <Field label="Product name" error={form.errors.name}>
                                <input className="field" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} placeholder="e.g. Studio Vessel Basin" />
                            </Field>
                        </div>
                        <Field label="Category">
                            <select className="field" value={form.data.category_id} onChange={(e) => form.setData('category_id', e.target.value)}>
                                <option value="">— Uncategorised —</option>
                                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                            </select>
                        </Field>
                        <Field label="SKU">
                            <input className="field" value={form.data.sku} onChange={(e) => form.setData('sku', e.target.value)} placeholder="AF-BAS-1001" />
                        </Field>
                        <Field label="Price" error={form.errors.price}>
                            <input type="number" min="0" step="1" className="field" value={form.data.price} onChange={(e) => form.setData('price', e.target.value)} />
                        </Field>
                        <Field label="Compare-at price (optional)">
                            <input type="number" min="0" step="1" className="field" value={form.data.compare_price} onChange={(e) => form.setData('compare_price', e.target.value)} />
                        </Field>
                        <Field label="Stock quantity">
                            <input type="number" min="0" className="field" value={form.data.stock} onChange={(e) => form.setData('stock', e.target.value)} />
                        </Field>
                        <Field label="Sort order">
                            <input type="number" className="field" value={form.data.sort_order} onChange={(e) => form.setData('sort_order', e.target.value)} />
                        </Field>
                        <div className="md:col-span-2">
                            <Field label="Short description">
                                <input className="field" value={form.data.short_description} onChange={(e) => form.setData('short_description', e.target.value)} placeholder="One-line summary for product cards." />
                            </Field>
                        </div>
                        <div className="md:col-span-2">
                            <Field label="Full description" hint="HTML is supported, e.g. <p>...</p><ul>...</ul>.">
                                <textarea className="field min-h-32" value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} />
                            </Field>
                        </div>
                        <div className="md:col-span-2">
                            <Field label="Main image" error={form.errors.image} hint={editing ? 'Leave empty to keep the current image.' : 'Square or portrait image works best.'}>
                                <input type="file" accept="image/*" className="field" onChange={(e) => form.setData('image', e.target.files?.[0] || null)} />
                            </Field>
                        </div>

                        <div className="md:col-span-2">
                            <p className="field-label">Gallery images</p>
                            <div className="mb-3 flex flex-wrap gap-3">
                                {form.data.gallery.map((path, index) => (
                                    <div key={`${path}-${index}`} className="relative h-20 w-20 border border-neutral-200">
                                        <img src={mediaUrl(path)} alt="" className="h-full w-full object-cover" />
                                        <button type="button" onClick={() => form.setData('gallery', form.data.gallery.filter((_, i) => i !== index))} className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center bg-ink text-xs text-white" aria-label="Remove image">×</button>
                                    </div>
                                ))}
                            </div>
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                className="field"
                                onChange={(e) => form.setData('gallery_files', Array.from(e.target.files || []))}
                            />
                            {form.errors.gallery_files && <p className="mt-1 text-[11px] text-red-600">{form.errors.gallery_files}</p>}
                        </div>

                        <div className="md:col-span-2">
                            <div className="mb-2 flex items-center justify-between">
                                <p className="field-label mb-0">Specifications</p>
                                <button type="button" onClick={() => form.setData('specs', [...form.data.specs, { key: '', value: '' }])} className="text-[11px] font-semibold uppercase link-underline">+ Add row</button>
                            </div>
                            <div className="space-y-2">
                                {form.data.specs.map((spec, index) => (
                                    <div key={index} className="flex gap-2">
                                        <input className="field" placeholder="Label (e.g. Material)" value={spec.key} onChange={(e) => form.setData('specs', form.data.specs.map((row, i) => i === index ? { ...row, key: e.target.value } : row))} />
                                        <input className="field" placeholder="Value (e.g. Solid brass)" value={spec.value} onChange={(e) => form.setData('specs', form.data.specs.map((row, i) => i === index ? { ...row, value: e.target.value } : row))} />
                                        <button type="button" onClick={() => form.setData('specs', form.data.specs.filter((_, i) => i !== index))} className="px-2 text-neutral-400 hover:text-ink" aria-label="Remove spec">×</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-6 border-t border-neutral-200 pt-5">
                        <Toggle label="Active (visible on website)" checked={form.data.is_active} onChange={(value) => form.setData('is_active', value)} />
                        <Toggle label="Feature on home page" checked={form.data.is_featured} onChange={(value) => form.setData('is_featured', value)} />
                    </div>

                    <div className="flex justify-end gap-3 border-t border-neutral-200 pt-5">
                        <button type="button" onClick={() => setOpen(false)} className="btn btn-outline btn-sm">Cancel</button>
                        <button type="submit" disabled={form.processing} className="btn btn-dark btn-sm disabled:opacity-50">{editing ? 'Save changes' : 'Create product'}</button>
                    </div>
                </form>
            </Modal>

            <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Delete product">
                <p className="text-sm text-neutral-600">Delete <strong>{confirm?.name}</strong>? This also removes its images from storage.</p>
                <div className="mt-6 flex justify-end gap-3">
                    <button type="button" onClick={() => setConfirm(null)} className="btn btn-outline btn-sm">Cancel</button>
                    <button type="button" onClick={() => { if (confirm) router.delete(`/AuthAdmin/products/${confirm.id}`, { preserveScroll: true }); setConfirm(null); }} className="btn btn-dark btn-sm">Delete</button>
                </div>
            </Modal>
        </AdminLayout>
    );
}
