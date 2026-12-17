import { motion, elevation, layout } from './tokens';

export const PALETAS = {
    claro: {
        primary: '#C60919',
        primaryHover: '#A50815',
        primarySoft: '#FDECEC',
        ink: '#15161A',
        inkSoft: '#1D1E24',
        sidebar: '#171717',
        whatsapp: '#08783E',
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
        border: '#E2E8F0',
        borderStrong: '#CDD1D8',
        background: '#F8FAFC',
        surfaceMuted: '#F1F5F9',
        surface: '#FFFFFF',
        inverse: '#FFFFFF',
        focus: '#D7141A',
    },
    escuro: {
        primary: '#D42D35',
        primaryHover: '#C52B33',
        primarySoft: '#3A181B',
        ink: '#3A3E48',
        inkSoft: '#4A4F5B',
        sidebar: '#171717',
        whatsapp: '#08783E',
        whatsappHover: '#096A38',
        whatsappSoft: '#15301F',
        excel: '#2E9A5E',
        danger: '#F0686B',
        warning: '#E8B54F',
        warningBg: '#382C12',
        success: '#4CC37E',
        successBg: '#15301F',
        text: '#ECEDEF',
        muted: '#B0B5C0',
        border: '#2B2E36',
        borderStrong: '#515662',
        background: '#09090B',
        surfaceMuted: '#1B1E25',
        surface: '#18181B',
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
    table: {
        headerBg: colors.background,
        rowHover: colors.surfaceMuted,
        rowSelected: colors.primarySoft,
        borderColor: colors.border,
        textMuted: colors.muted,
        compactPadding: '6px',
        comfortablePadding: '12px',
    },
    sidebarColors: {
        text: '#F5F5F5',
        muted: '#B5B5BD',
        border: '#343438',
        hover: '#29292D',
    },
    fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        md: '0.875rem',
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
        clientes: 'light-dark(#3B4FA8, #8298F5)',
        propostas: 'light-dark(#D7141A, #FF7378)',
        respostas: 'light-dark(#1F9D8B, #43CDB7)',
        whatsapp: 'light-dark(#1F9D8B, #43CDB7)',
        email: 'light-dark(#3B4FA8, #8298F5)',
        saida: 'light-dark(#D7141A, #FF7378)',
        neutro: 'light-dark(#B8BCC6, #A4A9B5)',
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
    motion,
    layout,
    elevation,
    shadow: elevation.low,
    shadowHover: elevation.medium,
    sidebarWidth: '240px',
    sidebarCollapsedWidth: '68px',
    breakpoints: {
        sm: '600px',
        md: '900px',
        lg: '1180px',
    },
} as const;

export type AppTheme = typeof theme;
