import styled from 'styled-components';

export const SectionTitle = styled.h3`
    margin: 12px 0 0;
    padding-top: 18px;
    border-top: 1px solid ${({ theme }) => theme.colors.border};
    font-size: ${({ theme }) => theme.fontSize.md};
`;
