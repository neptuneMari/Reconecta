import styled from 'styled-components';
import { Banner } from './BackupBanner.styles';

export const ErrorBanner = styled(Banner)`
    border-color: ${({ theme }) => theme.colors.danger};
    background: ${({ theme }) => theme.colors.primarySoft};

    > svg {
        color: ${({ theme }) => theme.colors.danger};
    }
`;
