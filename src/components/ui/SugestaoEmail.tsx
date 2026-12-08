import styled from 'styled-components';
import { Lightbulb } from 'lucide-react';
import { sugerirEmail } from '../../utils/emailSugestao';

const Linha = styled.p`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin: 6px 0 0;
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme }) => theme.colors.warning};

    button {
        padding: 0;
        border: 0;
        background: none;
        font: inherit;
        font-weight: 600;
        color: ${({ theme }) => theme.colors.text};
        text-decoration: underline;
        cursor: pointer;
    }
`;

interface SugestaoEmailProps {
    email: string;
    onApply: (email: string) => void;
}

/** Aviso "Você quis dizer …?" para e-mails com provável erro de digitação no domínio. */
export const SugestaoEmail = ({ email, onApply }: SugestaoEmailProps) => {
    const sugestao = sugerirEmail(email);
    if (!sugestao) return null;

    return (
        <Linha role="status">
            <Lightbulb size={14} aria-hidden="true" />
            <span>
                Você quis dizer <strong>{sugestao}</strong>?
            </span>
            <button type="button" onClick={() => onApply(sugestao)}>
                Corrigir
            </button>
        </Linha>
    );
};
