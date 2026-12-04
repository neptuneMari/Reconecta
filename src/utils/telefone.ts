const VALID_DDDS = new Set([
    11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 28, 31, 32, 33, 34, 35, 37, 38, 41, 42, 43, 44, 45,
    46, 47, 48, 49, 51, 53, 54, 55, 61, 62, 63, 64, 65, 66, 67, 68, 69, 71, 73, 74, 75, 77, 79, 81, 82, 83,
    84, 85, 86, 87, 88, 89, 91, 92, 93, 94, 95, 96, 97, 98, 99,
]);

export const onlyDigits = (value: string): string => value.replace(/\D/g, '');

const stripPrefixes = (raw: string): string => {
    let digits = onlyDigits(raw);

    if (digits.length >= 12 && digits.startsWith('55')) {
        digits = digits.slice(2);
    }

    if (digits.startsWith('0')) {
        digits = digits.slice(1);
    }

    return digits;
};

const hasValidDdd = (digits: string): boolean => VALID_DDDS.has(Number(digits.slice(0, 2)));

export const normalizeBrazilianPhone = (raw: string): string | null => {
    const digits = stripPrefixes(raw);
    if (!hasValidDdd(digits)) return null;

    const [ddd, number] = [digits.slice(0, 2), digits.slice(2)];

    if (number.length === 9) return number.startsWith('9') ? `55${digits}` : null;
    if (number.length !== 8) return null;
    if (/^[2-5]/.test(number)) return `55${digits}`;
    if (/^[6-9]/.test(number)) return `55${ddd}9${number}`;
    return null;
};

export const normalizeStoredPhone = (raw: string): string | null => {
    const strict = normalizeBrazilianPhone(raw);
    if (strict) return strict;

    const digits = stripPrefixes(raw);
    const isValidLength = digits.length === 10 || digits.length === 11;
    return isValidLength && hasValidDdd(digits) ? `55${digits}` : null;
};

export const formatPhoneMask = (raw: string): string => {
    const digits = onlyDigits(raw).slice(0, 11);

    if (digits.length <= 2) return digits.length ? `(${digits}` : '';
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) {
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

export const formatNormalizedPhone = (normalized: string): string =>
    `+55 ${formatPhoneMask(normalized.slice(2))}`;

export const formatOptionalPhone = (normalized?: string, fallback = ''): string =>
    normalized ? formatNormalizedPhone(normalized) : fallback;
