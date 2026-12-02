import styled from 'styled-components';
import type { ClientResponse, ContactStatus } from '../../types/contact';

export const StatusBadge = styled.span<{ $status: ContactStatus }>`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 10px 3px 8px;
    border-radius: ${({ theme }) => theme.radius.pill};
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: 700;
    line-height: 1.4;
    white-space: nowrap;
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

export const ResponseBadge = styled(StatusBadge).attrs({ $status: 'Sem contato' as ContactStatus })<{
    $response: ClientResponse;
}>`
    background: ${({ theme, $response }) => theme.response[$response].background};
    color: ${({ theme, $response }) => theme.response[$response].text};
`;
