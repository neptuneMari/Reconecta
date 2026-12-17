// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ErrorBoundary } from 'react-error-boundary';
import { ThemeProvider } from 'styled-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { theme } from '../../styles/theme';
import { ErrorFallback } from './ErrorFallback';

let shouldFail = true;
const Fragile = () => {
    if (shouldFail) throw new Error('quebrou');
    return createElement('p', null, 'Tela funcionando');
};

const renderWithBoundary = () =>
    render(
        createElement(
            ThemeProvider,
            { theme },
            createElement(ErrorBoundary, { FallbackComponent: ErrorFallback }, createElement(Fragile)),
        ),
    );

describe('ErrorFallback', () => {
    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
        shouldFail = true;
    });

    it('mostra a tela de recuperação em vez de deixar a página em branco', () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        renderWithBoundary();

        expect(screen.getByRole('alert').textContent).toContain('Os dados já gravados não são apagados');
    });

    it('"Tentar de novo" desenha a tela outra vez', () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        renderWithBoundary();

        shouldFail = false;
        fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));

        expect(screen.getByText('Tela funcionando')).toBeTruthy();
    });
});
