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

    :root[data-tema='escuro'] body {
        background-image: url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27120%27 height=%27120%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%27.85%27 numOctaves=%273%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27 opacity=%27.025%27/%3E%3C/svg%3E"), radial-gradient(circle at 20% 0%, color-mix(in srgb, ${({ theme }) => theme.colors.primary} 3%, transparent), transparent 45%);
    }

    button, input, select, textarea {
        font: inherit;
    }

    body, header, aside, section, button, input, select, textarea, a {
        transition-property: background-color, border-color, color, box-shadow;
        transition-duration: ${({ theme }) => theme.motion.normal};
        transition-timing-function: ease-in-out;
    }

    img, video { max-width: 100%; }
    textarea { max-width: 100%; }

    h1, h2, h3 {
        letter-spacing: -0.01em;
    }

    :focus-visible {
        outline: 2px solid ${({ theme }) => theme.colors.focus};
        outline-offset: 2px;
    }

    html { scrollbar-color: ${({ theme }) => theme.colors.borderStrong} transparent; scrollbar-width: thin; }
    input:focus-visible, textarea:focus-visible, select:focus-visible {
        box-shadow: 0 0 0 4px ${({ theme }) => theme.colors.primarySoft};
    }

    .skip-link {
        position: fixed;
        top: 8px;
        left: 8px;
        z-index: 1000;
        padding: 10px 16px;
        border-radius: 8px;
        background: ${({ theme }) => theme.colors.surface};
        color: ${({ theme }) => theme.colors.text};
        transform: translateY(-150%);
    }
    .skip-link:focus { transform: translateY(0); }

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

    :root[data-movimento='reduzido'] *,
    :root[data-movimento='reduzido'] *::before,
    :root[data-movimento='reduzido'] *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition: none !important;
        scroll-behavior: auto !important;
    }
    :root[data-movimento='reduzido'] body { background-image: none; }

    @media (prefers-reduced-motion: reduce) {
        body { background-image: none !important; }
        *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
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

        .skip-link,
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
