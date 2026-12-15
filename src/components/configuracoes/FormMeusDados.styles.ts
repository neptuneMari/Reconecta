import styled from 'styled-components';

export const FotoLinha = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 16px;

    > div {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
    }

    small {
        flex-basis: 100%;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.xs};
    }
`;

export const Foto = styled.span`
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 88px;
    height: 88px;
    overflow: hidden;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.primary};
    box-shadow:
        0 0 0 3px ${({ theme }) => theme.colors.surface},
        0 0 0 6px ${({ theme }) => theme.colors.primarySoft};
    color: #fff;
    font-size: 1.6rem;
    font-weight: 800;

    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
`;

export const Duas = styled.div`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        grid-template-columns: minmax(0, 1fr);
    }
`;
