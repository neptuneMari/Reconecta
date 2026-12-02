import { useEffect, useRef, type ReactNode } from 'react';
import styled from 'styled-components';
import { UserPlus } from 'lucide-react';
import { IconTile } from './Card';
import { Stepper } from './Stepper';

interface StepCardProps {
    step: number;
    title: string;
    description?: ReactNode;
    children: ReactNode;
}

const Card = styled.section`
    position: relative;
    overflow: hidden;
    background: ${({ theme }) => theme.colors.surface};
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.md};
    box-shadow: ${({ theme }) => theme.shadow};

    &::before {
        content: '';
        position: absolute;
        top: 24px;
        left: 0;
        width: 4px;
        height: 48px;
        border-radius: 0 4px 4px 0;
        background: ${({ theme }) => theme.colors.primary};
    }
`;

const Header = styled.header`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding: 24px 32px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        padding: 20px;
    }
`;

const Heading = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;

    h2 {
        margin: 0;
        font-size: 1.35rem;
        font-weight: 800;
    }

    p {
        margin: 2px 0 0;
        color: ${({ theme }) => theme.colors.muted};
    }
`;

const Body = styled.div`
    padding: 28px 32px 32px;

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        padding: 20px;
    }
`;

const Title = styled.h3`
    margin: 0 0 6px;
    font-size: 1.2rem;
    font-weight: 700;

    &:focus {
        outline: none;
    }
`;

const Description = styled.div`
    margin: 0 0 22px;
    color: ${({ theme }) => theme.colors.muted};
`;

export const StepCard = ({ step, title, description, children }: StepCardProps) => {
    const titleRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        titleRef.current?.focus({ preventScroll: true });
    }, [title]);

    return (
        <Card id="cadastro" aria-labelledby="flow-title">
            <Header>
                <Heading>
                    <IconTile $tone="soft">
                        <UserPlus size={22} aria-hidden="true" />
                    </IconTile>
                    <div>
                        <h2 id="flow-title">Cadastro de cliente</h2>
                        <p>Recontato pelo WhatsApp ou por e-mail</p>
                    </div>
                </Heading>
                <Stepper current={step} />
            </Header>

            <Body>
                <Title ref={titleRef} tabIndex={-1}>
                    {title}
                </Title>
                {description && <Description>{description}</Description>}
                {children}
            </Body>
        </Card>
    );
};
