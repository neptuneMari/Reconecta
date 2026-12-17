import styled from 'styled-components';
import { Button } from '../ui/Button';

export const Header = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    h3 {
        margin: 0;
        font-size: 1rem;
    }
    p {
        margin: 4px 0 0;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.sm};
    }
`;
export const List = styled.ul`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
    gap: 8px;
    list-style: none;
    padding: 0;
    margin: 16px 0;
    max-height: 320px;
    overflow: auto;
    li {
        min-width: 0;
    }
`;
export const ClientButton = styled(Button)`
    width: 100%;
    justify-content: flex-start;
    text-align: left;
    min-width: 0;
    span {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    svg {
        flex-shrink: 0;
    }
`;
export const Footer = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
    color: ${({ theme }) => theme.colors.muted};
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-variant-numeric: tabular-nums;
`;
