// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { theme } from '../../styles/theme';
import { makeCliente } from '../../test/factories';
import type { Cliente } from '../../types/cliente';
import { FormEdicaoCliente } from './FormEdicaoCliente';

const renderForm = (cliente: Cliente, takenEmail = 'outra@email.com') => {
    const onSave = vi.fn();
    render(
        createElement(
            ThemeProvider,
            { theme },
            createElement(FormEdicaoCliente, {
                cliente,
                isPhoneTaken: () => false,
                isEmailTaken: (email: string) => email.toLowerCase() === takenEmail,
                onSave,
                onCancel: () => undefined,
            }),
        ),
    );
    return onSave;
};

const type = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
const save = () => fireEvent.click(screen.getByRole('button', { name: /Salvar/ }));

describe('FormEdicaoCliente', () => {
    afterEach(cleanup);

    it('cliente sem telefone não pode usar o e-mail de outro cliente', () => {
        const onSave = renderForm(makeCliente({ phone: undefined, email: 'ana@email.com' }));

        type('E-mail', 'Outra@Email.com');
        save();

        expect(screen.getByText('Outro cliente já usa este e-mail.')).toBeTruthy();
        expect(onSave).not.toHaveBeenCalled();
    });

    it('cliente com telefone pode compartilhar o e-mail (ex.: casal)', () => {
        const onSave = renderForm(makeCliente({ phone: '5511987654321' }));

        type('E-mail', 'outra@email.com');
        save();

        expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ email: 'outra@email.com' }));
    });

    it('exige telefone ou e-mail', () => {
        const onSave = renderForm(makeCliente({ phone: '5511987654321', email: undefined }));

        type('Telefone', '');
        save();

        expect(screen.getByText('Informe o telefone ou o e-mail.')).toBeTruthy();
        expect(onSave).not.toHaveBeenCalled();
    });

    it('salva os dados formatados', () => {
        const onSave = renderForm(makeCliente({ phone: '5511987654321' }));

        type('Nome', 'maria da silva');
        type('Tags (separadas por vírgula)', ' indicação , SP ,');
        save();

        expect(onSave).toHaveBeenCalledWith(
            expect.objectContaining({
                name: 'Maria da Silva',
                phone: '5511987654321',
                tags: ['indicação', 'SP'],
            }),
        );
    });
});
