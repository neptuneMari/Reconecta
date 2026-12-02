import styled from 'styled-components';

export const Fieldset = styled.fieldset`
    margin: 16px 0 0;
    padding: 12px 16px;
    border: 2px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.sm};
`;

export const Legend = styled.legend`
    padding: 0 6px;
    font-weight: 600;
`;

export const Option = styled.label`
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    cursor: pointer;

    input {
        width: 18px;
        height: 18px;
        accent-color: ${({ theme }) => theme.colors.primary};
    }
`;
