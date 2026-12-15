import styled, { css } from 'styled-components';

type NoticeTone = 'info' | 'warning' | 'success' | 'danger';

const tones = {
    info: css`
        background: light-dark(#f3f4f6, #23262d);
        border-color: ${({ theme }) => theme.colors.ink};
    `,
    warning: css`
        background: ${({ theme }) => theme.colors.warningBg};
        border-color: ${({ theme }) => theme.colors.warning};
    `,
    danger: css`
        background: ${({ theme }) => theme.colors.primarySoft};
        border-color: ${({ theme }) => theme.colors.danger};
    `,
    success: css`
        background: ${({ theme }) => theme.colors.successBg};
        border-color: ${({ theme }) => theme.colors.success};
    `,
};

export const Notice = styled.div<{ $tone?: NoticeTone }>`
    margin: 16px 0;
    padding: 12px 16px;
    border-left: 4px solid;
    border-radius: ${({ theme }) => theme.radius.sm};

    p {
        margin: 0;
    }

    p + p {
        margin-top: 6px;
    }

    ${({ $tone = 'info' }) => tones[$tone]}
`;
