export const PALETAS = {
    claro: {
        primary: '#D7141A',
        primaryHover: '#B00F14',
        primarySoft: '#FDECEC',
        ink: '#15161A',
        inkSoft: '#1D1E24',
        sidebar: '#15161A',
        whatsapp: '#128C4A',
        whatsappHover: '#0D6E3A',
        whatsappSoft: '#E7F7EE',
        excel: '#1D6F42',
        danger: '#C62828',
        warning: '#8A5A00',
        warningBg: '#FFF4D6',
        success: '#1B6E3C',
        successBg: '#E3F5EA',
        text: '#15161A',
        muted: '#5E6370',
        border: '#E2E4E9',
        borderStrong: '#CDD1D8',
        background: '#F4F5F7',
        surfaceMuted: '#F9FAFB',
        surface: '#FFFFFF',
        inverse: '#FFFFFF',
        focus: '#D7141A',
    },
    escuro: {
        primary: '#E5383E',
        primaryHover: '#F2575C',
        primarySoft: '#3A181B',
        ink: '#3A3E48',
        inkSoft: '#4A4F5B',
        sidebar: '#0B0C0F',
        whatsapp: '#1FA35A',
        whatsappHover: '#25B866',
        whatsappSoft: '#15301F',
        excel: '#2E9A5E',
        danger: '#F0686B',
        warning: '#E8B54F',
        warningBg: '#382C12',
        success: '#4CC37E',
        successBg: '#15301F',
        text: '#ECEDEF',
        muted: '#9EA4B0',
        border: '#2B2E36',
        borderStrong: '#3C404B',
        background: '#0F1115',
        surfaceMuted: '#1B1E25',
        surface: '#16181D',
        inverse: '#FFFFFF',
        focus: '#F2575C',
    },
} as const;

export type Tema = keyof typeof PALETAS;
export type NomeCor = keyof (typeof PALETAS)['claro'];

const kebab = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
export const variavelDaCor = (name: NomeCor) => `--rc-${kebab(name)}`;

export const declararPaleta = (tema: Tema): string =>
    Object.entries(PALETAS[tema])
        .map(([name, value]) => `${variavelDaCor(name as NomeCor)}: ${value};`)
        .join('\n');

const colors = Object.fromEntries(
    Object.keys(PALETAS.claro).map((name) => [name, `var(${variavelDaCor(name as NomeCor)})`]),
) as Record<NomeCor, string>;

export const theme = {
    colors,
    fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        md: '1rem',
        lg: '1.25rem',
        xl: '1.75rem',
    },
    spacing: {
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '24px',
        xl: '32px',
    },
    status: {
        Pendente: { background: 'light-dark(#FFF4D6, #382C12)', text: 'light-dark(#8A5A00, #E8B54F)' },
        'WhatsApp enviado': {
            background: 'light-dark(#E3F5EA, #15301F)',
            text: 'light-dark(#1B6E3C, #6FD39A)',
        },
        'E-mail enviado': {
            background: 'light-dark(#ECEDF0, #262A31)',
            text: 'light-dark(#1D1E24, #D5D8DE)',
        },
        'Sem contato': { background: 'light-dark(#F3F4F6, #23262D)', text: 'light-dark(#5E6370, #9EA4B0)' },
        'Não deseja contato': {
            background: 'light-dark(#FDECEC, #3A181B)',
            text: 'light-dark(#B3261E, #F28B82)',
        },
        'Lead não qualificado': {
            background: 'light-dark(#F3F4F6, #23262D)',
            text: 'light-dark(#5E6370, #9EA4B0)',
        },
    },
    response: {
        'Aguardando resposta': {
            background: 'light-dark(#F3F4F6, #23262D)',
            text: 'light-dark(#5E6370, #9EA4B0)',
        },
        Interessado: { background: 'light-dark(#FFF4D6, #382C12)', text: 'light-dark(#8A5A00, #E8B54F)' },
        'Pediu para entrar em contato depois': {
            background: 'light-dark(#E3EEFB, #172A45)',
            text: 'light-dark(#1F4E8A, #8AB4F8)',
        },
        'Encaminhado ao especialista': {
            background: 'light-dark(#FFE9D9, #3D2614)',
            text: 'light-dark(#8A3B00, #F2A365)',
        },
        'Não interessado': {
            background: 'light-dark(#FDECEC, #3A181B)',
            text: 'light-dark(#B3261E, #F28B82)',
        },
        'Não recebe e-mail': {
            background: 'light-dark(#EDE7F6, #2A2140)',
            text: 'light-dark(#4A2C8A, #C3A8F0)',
        },
    },
    chart: {
        clientes: '#3B4FA8',
        propostas: '#D7141A',
        respostas: '#1F9D8B',
        whatsapp: '#1F9D8B',
        email: '#3B4FA8',
        saida: '#D7141A',
        neutro: '#B8BCC6',
        grid: 'var(--rc-border)',
        calor: ['#F2A0A3', '#E86A6E', '#D7141A', '#A80E13', '#6E0A0D'],
        vazio: 'var(--rc-surface-muted)',
    },
    radius: {
        xs: '4px',
        sm: '8px',
        md: '10px',
        lg: '12px',
        pill: '999px',
    },
    shadow: '0 1px 3px rgba(16, 17, 20, 0.06)',
    shadowHover: '0 4px 14px rgba(16, 17, 20, 0.1)',
    sidebarWidth: '248px',
    sidebarCollapsedWidth: '72px',
    breakpoints: {
        sm: '600px',
        md: '900px',
        lg: '1180px',
    },
} as const;

export type AppTheme = typeof theme;
