import { useCallback, useEffect, useState } from 'react';
import type { Product } from '@/types';

export type CartLine = {
    id: number;
    name: string;
    slug: string;
    price: number;
    image: string;
    stock: number;
    quantity: number;
};

const KEY = 'sirfantraders.cart';
const EVENT = 'sirfantraders:cart-changed';

export function readCart(): CartLine[] {
    if (typeof window === 'undefined') return [];

    try {
        const raw = window.localStorage.getItem(KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? (parsed as CartLine[]) : [];
    } catch {
        return [];
    }
}

function writeCart(lines: CartLine[]): void {
    window.localStorage.setItem(KEY, JSON.stringify(lines));
    window.dispatchEvent(new Event(EVENT));
}

export function addToCart(product: Product, quantity = 1): void {
    const lines = readCart();
    const exists = lines.find((line) => line.id === product.id);

    if (exists) {
        exists.quantity = Math.min(exists.quantity + quantity, Math.max(product.stock, 1));
        exists.price = Number(product.price);
        exists.image = product.image_url;
    } else {
        lines.push({
            id: product.id,
            name: product.name,
            slug: product.slug,
            price: Number(product.price),
            image: product.image_url,
            stock: product.stock,
            quantity: Math.min(quantity, Math.max(product.stock, 1)),
        });
    }

    writeCart(lines);
}

export function setQuantity(id: number, quantity: number): void {
    const lines = readCart().map((line) =>
        line.id === id ? { ...line, quantity: Math.max(1, Math.min(quantity, Math.max(line.stock, 1))) } : line,
    );
    writeCart(lines);
}

export function removeFromCart(id: number): void {
    writeCart(readCart().filter((line) => line.id !== id));
}

export function clearCart(): void {
    writeCart([]);
}

export function useCart(): {
    lines: CartLine[];
    count: number;
    subtotal: number;
    setQuantity: (id: number, quantity: number) => void;
    remove: (id: number) => void;
} {
    const [lines, setLines] = useState<CartLine[]>(readCart);

    useEffect(() => {
        const sync = () => setLines(readCart());
        window.addEventListener(EVENT, sync);
        window.addEventListener('storage', sync);
        return () => {
            window.removeEventListener(EVENT, sync);
            window.removeEventListener('storage', sync);
        };
    }, []);

    return {
        lines,
        count: lines.reduce((sum, line) => sum + line.quantity, 0),
        subtotal: lines.reduce((sum, line) => sum + line.price * line.quantity, 0),
        setQuantity: useCallback((id: number, quantity: number) => setQuantity(id, quantity), []),
        remove: useCallback((id: number) => removeFromCart(id), []),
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
