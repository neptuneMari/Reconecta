import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const inlineFavicon = (): Plugin => ({
    name: 'inline-favicon',
    transformIndexHtml: (html) => {
        const svg = readFileSync(new URL('./public/favicon.svg', import.meta.url), 'utf8');
        return html.replace('./favicon.svg', `data:image/svg+xml,${encodeURIComponent(svg)}`);
    },
});

export default defineConfig(({ mode }) => {
    const isOffline = mode === 'offline';

    return {
        base: './',
        plugins: [react(), ...(isOffline ? [viteSingleFile(), inlineFavicon()] : [])],
        build: {
            outDir: isOffline ? 'dist-offline' : 'dist',
            copyPublicDir: !isOffline,
        },
        resolve: {
            alias: {
                exceljs: 'exceljs/dist/exceljs.bare.min.js',
            },
        },
    };
});
