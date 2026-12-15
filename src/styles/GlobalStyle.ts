import { createGlobalStyle } from 'styled-components';
import { declararPaleta } from './theme';

export const GlobalStyle = createGlobalStyle`
    :root {
        color-scheme: light;
        ${declararPaleta('claro')}
    }

    :root[data-tema='escuro'] {
        color-scheme: dark;
        ${declararPaleta('escuro')}
    }

    *, *::before, *::after {
        box-sizing: border-box;
    }

    html {
        scroll-padding-top: 96px;
    }

    body {
        margin: 0;
        font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
        font-size: ${({ theme }) => theme.fontSize.md};
        line-height: 1.5;
        color: ${({ theme }) => theme.colors.text};
        background: ${({ theme }) => theme.colors.background};
        -webkit-font-smoothing: antialiased;
        font-variant-numeric: tabular-nums;
    }

    button, input, select, textarea {
        font: inherit;
    }

    body, header, aside, section, button, input, select {
        transition-property: background-color, border-color, color;
        transition-duration: 0.15s;
    }

    h1, h2, h3 {
        letter-spacing: -0.01em;
    }

    :focus-visible {
        outline: 2px solid ${({ theme }) => theme.colors.focus};
        outline-offset: 2px;
    }

    .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
    }

    @media (prefers-reduced-motion: reduce) {
        * {
            transition: none !important;
            scroll-behavior: auto !important;
        }
    }

    @media print {
        :root,
        :root[data-tema='escuro'] {
            color-scheme: light;
            ${declararPaleta('claro')}
        }

        body {
            background: #fff;
        }

        aside,
        [data-sem-impressao] {
            display: none !important;
        }

        section {
            box-shadow: none !important;
            break-inside: avoid;
        }

        * {
            transition: none !important;
        }
    }
`;
