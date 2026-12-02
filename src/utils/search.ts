import type { ContactRecord } from '../types/contact';
import { onlyDigits } from './phone';

export const normalizeText = (text: string): string =>
    text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export const filterRecords = (records: ContactRecord[], query: string): ContactRecord[] => {
    const text = normalizeText(query);
    const digits = onlyDigits(query);

    if (!text) return records;

    return records.filter(
        ({ name, phone, email }) =>
            normalizeText(name).includes(text) ||
            normalizeText(email ?? '').includes(text) ||
            (digits.length >= 3 && Boolean(phone?.includes(digits))),
    );
};
