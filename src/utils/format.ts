export const twoDigits = (value: number): string => String(value).padStart(2, '0');

export const formatClock = (minutes: number): string =>
    `${twoDigits(Math.floor(minutes / 60) % 24)}:${twoDigits(minutes % 60)}`;

export const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

const CONNECTORS = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);

export const getInitials = (fullName: string): string => {
    const words = fullName
        .trim()
        .split(/\s+/)
        .filter((word) => word && !CONNECTORS.has(word.toLowerCase()));
    const first = words[0]?.charAt(0) ?? '';
    const last = words.length > 1 ? words[words.length - 1].charAt(0) : '';

    return (first + last).toUpperCase() || '?';
};

const isSameDay = (a: Date, b: Date): boolean =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export const formatShortDateTime = (iso: string, now: Date = new Date()): string => {
    const date = new Date(iso);
    const time = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);

    if (isSameDay(date, now)) return `Hoje, ${time}`;
    if (isSameDay(date, yesterday)) return `Ontem, ${time}`;

    const day = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    return `${day}, ${time}`;
};

export const pluralize = (count: number, singular: string, plural = `${singular}s`): string =>
    `${count.toLocaleString('pt-BR')} ${count === 1 ? singular : plural}`;

export const formatRelativeTime = (iso: string, now: Date = new Date()): string => {
    const minutes = Math.floor((now.getTime() - new Date(iso).getTime()) / 60000);

    if (minutes < 1) return 'agora';
    if (minutes < 60) return `há ${minutes} min`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `há ${hours} h`;

    return `há ${pluralize(Math.floor(hours / 24), 'dia')}`;
};

export const formatDateTime = (iso: string): string =>
    new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
