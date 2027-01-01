import { router, usePage } from '@inertiajs/react';
import type { Product, SharedProps } from '@/types';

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

export const emptyCart: CartSummary = { lines: [], count: 0, subtotal: 0 };

export function addToCart(product: Product, quantity = 1, onFinish?: () => void): void {
    router.post(
        '/cart/items',
        { product_id: product.id, quantity },
        { preserveScroll: true, preserveState: true, onFinish },
    );
}

export function setQuantity(id: number, quantity: number): void {
    router.patch(
        `/cart/items/${id}`,
        { quantity },
        { preserveScroll: true, preserveState: true },
    );
}

export function removeFromCart(id: number): void {
    router.delete(`/cart/items/${id}`, { preserveScroll: true, preserveState: true });
}

export function useCart(): {
    lines: CartLine[];
    count: number;
    subtotal: number;
    setQuantity: (id: number, quantity: number) => void;
    remove: (id: number) => void;
} {
    const { cart } = usePage<SharedProps>().props;
    const summary = cart ?? emptyCart;

    return {
        lines: summary.lines,
        count: summary.count,
        subtotal: summary.subtotal,
        setQuantity,
        remove: removeFromCart,
    };
}

export function formatMoney(value: Money, currency = 'PKR'): string {
    const number = typeof value === 'number' ? value : Number(value);
    try {
        return new Intl.NumberFormat('en-PK', {
            style: 'currency',
            currency,
            maximumFractionDigits: 0,
        }).format(number);
    } catch {
        return `${currency} ${number.toLocaleString('en-PK')}`;
    }
}

type Money = string | number;
