import type { Cliente } from '../types/cliente';
import { onlyDigits } from './telefone';

export const normalizeText = (text: string): string =>
    text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export const filterClientes = (clientes: Cliente[], query: string): Cliente[] => {
    const text = normalizeText(query);
    const digits = onlyDigits(query);

    if (!text) return clientes;

    return clientes.filter(
        ({ name, phone, email }) =>
            normalizeText(name).includes(text) ||
            normalizeText(email ?? '').includes(text) ||
            (digits.length >= 3 && Boolean(phone?.includes(digits))),
    );
};
