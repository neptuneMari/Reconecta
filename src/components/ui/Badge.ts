import styled from 'styled-components';
import type { RespostaCliente, StatusContato } from '../../types/cliente';

export const StatusBadge = styled.span<{ $status: StatusContato }>`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 10px 3px 8px;
    border-radius: ${({ theme }) => theme.radius.pill};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 700;
    line-height: 1.4;
    white-space: nowrap;
    border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
    max-width: 100%;
    overflow: hidden;
    background: ${({ theme, $status }) => theme.status[$status]?.background ?? theme.colors.background};
    color: ${({ theme, $status }) => theme.status[$status]?.text ?? theme.colors.muted};

    &::before {
        content: '';
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: currentColor;
        flex-shrink: 0;
    }
`;

export const SeloResposta = styled(StatusBadge).attrs({ $status: 'Sem contato' as StatusContato })<{
    $response: RespostaCliente;
}>`
    background: ${({ theme, $response }) => theme.response[$response].background};
    color: ${({ theme, $response }) => theme.response[$response].text};
`;
