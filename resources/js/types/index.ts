import type { User } from './auth';

export type { User } from './auth';

export type NavItem = {
    id: number;
    parent_id: number | null;
    label: string;
    href: string;
    icon: string | null;
    badge: string | null;
    sort_order: number;
    is_active: boolean;
    open_new_tab: boolean;
    children: NavItem[];
};

export type Category = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    image: string | null;
    image_url: string;
    sort_order: number;
    is_active: boolean;
    products_count?: number;
};

export type Product = {
    id: number;
    category_id: number | null;
    category?: Pick<Category, 'id' | 'name' | 'slug'> | null;
    name: string;
    slug: string;
    short_description: string | null;
    description: string | null;
    price: string;
    compare_price: string | null;
    sku: string | null;
    stock: number;
    image: string | null;
    image_url: string;
    gallery: string[] | null;
    gallery_urls: string[];
    specs: Record<string, string> | null;
    is_featured: boolean;
    is_active: boolean;
    sort_order: number;
    created_at?: string;
    updated_at?: string;
};

export type Slider = {
    id: number;
    title: string;
    subtitle: string | null;
    description: string | null;
    image: string | null;
    image_url: string;
    cta_text: string | null;
    cta_link: string;
    sort_order: number;
    is_active: boolean;
};

export type ContentPage = {
    id: number;
    title: string;
    slug: string;
    body: string | null;
    meta_description: string | null;
    is_active: boolean;
    show_in_footer: boolean;
    sort_order: number;
};

export type OrderItem = {
    id: number;
    order_id: number;
    product_id: number | null;
    name: string;
    price: string;
    quantity: number;
    image: string | null;
};

export type Order = {
    id: number;
    order_number: string;
    customer_name: string;
    email: string;
    phone: string;
    address: string;
    city: string | null;
    postal_code: string | null;
    notes: string | null;
    subtotal: string;
    shipping: string;
    total: string;
    status: string;
    created_at: string;
    updated_at: string;
    items?: OrderItem[];
};

export type Inquiry = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    subject: string | null;
    message: string;
    is_read: boolean;
    created_at: string;
};

export type Customer = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    created_at?: string;
};

export type CartLine = {
    id: number;
    product_id: number;
    name: string;
    slug: string;
    price: number;
    image: string;
    stock: number;
    quantity: number;
};

export type CartSummary = {
    lines: CartLine[];
    count: number;
    subtotal: number;
};

export type Paginated<T> = {
    data: T[];
    links: Array<{ url: string | null; label: string; active: boolean }>;
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    per_page: number;
    total: number;
};

export type SharedProps = {
    name: string;
    site: Record<string, string>;
    navigation: NavItem[];
    categories: Category[];
    footerPages: ContentPage[];
    cart: CartSummary;
    auth: { user: User | null };
    customer: Customer | null;
    flash: { success?: string; error?: string; status?: string };
};

export type Money = string | number;
