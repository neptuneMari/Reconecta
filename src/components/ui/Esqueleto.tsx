import styled, { keyframes } from 'styled-components';

const brilho = keyframes`
    from { background-position: 100% 0; }
    to { background-position: -100% 0; }
`;

export const Esqueleto = styled.span<{ $w?: string; $h?: string; $round?: boolean }>`
    display: block;
    width: ${({ $w = '100%' }) => $w};
    max-width: 100%;
    height: ${({ $h = '14px' }) => $h};
    border-radius: ${({ theme, $round }) => ($round ? '50%' : theme.radius.sm)};
    background: linear-gradient(
        90deg,
        light-dark(#eef0f3, #23262d) 25%,
        light-dark(#f6f7f9, #1b1e25) 50%,
        light-dark(#eef0f3, #23262d) 75%
    );
    background-size: 200% 100%;
    animation: ${brilho} 1.2s ease-in-out infinite;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const Cartao = styled.div`
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 18px 20px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.surface};
`;

const GradeCartoes = styled.div`
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 20px;

    @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        grid-template-columns: 1fr;
    }
`;

const Linha = styled.div`
    display: grid;
    grid-template-columns: 36px minmax(0, 2.2fr) minmax(0, 1fr) minmax(0, 1.3fr) minmax(0, 1.5fr) 96px;
    align-items: center;
    gap: 16px;
    padding: 14px;

    & + & {
        border-top: 1px solid ${({ theme }) => theme.colors.border};
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
        grid-template-columns: 36px minmax(0, 1fr);

        > :nth-child(n + 3) {
            display: none;
        }
    }
`;

export const EsqueletoCartoes = () => (
    <GradeCartoes aria-hidden="true">
        {Array.from({ length: 4 }, (_, index) => (
            <Cartao key={index}>
                <Esqueleto $w="45%" $h="12px" />
                <Esqueleto $w="35%" $h="32px" />
                <Esqueleto $w="70%" $h="12px" />
            </Cartao>
        ))}
    </GradeCartoes>
);

export const EsqueletoLinhas = ({ count = 6 }: { count?: number }) => (
    <div role="status" aria-label="Carregando clientes">
        {Array.from({ length: count }, (_, index) => (
            <Linha key={index} aria-hidden="true">
                <Esqueleto $w="36px" $h="36px" $round />
                <div>
                    <Esqueleto $w="60%" />
                    <Esqueleto $w="40%" $h="11px" style={{ marginTop: 6 }} />
                </div>
                <Esqueleto $w="70%" />
                <Esqueleto $w="80%" $h="20px" />
                <Esqueleto $w="80%" $h="20px" />
                <Esqueleto $w="60px" />
            </Linha>
        ))}
    </div>
);

export const EsqueletoPagina = () => (
    <div role="status" aria-label="Carregando página" style={{ display: 'grid', gap: 20 }}>
        <Esqueleto $w="min(240px, 70%)" $h="28px" aria-hidden="true" />
        <EsqueletoCartoes />
        <Cartao aria-hidden="true">
            {Array.from({ length: 5 }, (_, i) => (
                <Esqueleto key={i} $h="36px" />
            ))}
        </Cartao>
    </div>
);
