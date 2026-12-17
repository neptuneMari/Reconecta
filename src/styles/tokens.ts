export const motion = {
    fast: '150ms',
    normal: '200ms',
    drawer: '250ms',
    ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
} as const;
export const elevation = {
    low: '0 1px 3px rgba(16, 17, 20, 0.06)',
    medium: '0 4px 14px rgba(16, 17, 20, 0.08), 0 10px 25px -5px rgba(16, 17, 20, 0.05)',
    overlay: '0 12px 48px rgba(16, 17, 20, 0.22)',
} as const;

// Shared dimensions for forms, panels and page sections.
export const layout = {
    fieldHeight: '44px',
    cardPadding: '24px',
    cardPaddingMobile: '16px',
    sectionGap: '24px',
    controlGap: '8px',
} as const;
