import { Check } from 'lucide-react';
import styled, { css } from 'styled-components';

const FLOW_STEPS = ['Identificação', 'Contato', 'Envio'] as const;

type StepState = 'done' | 'current' | 'upcoming';

interface StepperProps {
    current: number;
}

const List = styled.ol`
    display: flex;
    align-items: flex-start;
    margin: 0;
    padding: 0;
    list-style: none;
`;

const Item = styled.li`
    display: flex;
    align-items: flex-start;

    &:not(:last-child)::after {
        content: '';
        width: 44px;
        height: 2px;
        margin: 15px 6px 0;
        background: ${({ theme }) => theme.colors.border};
    }

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        &:not(:last-child)::after {
            width: 18px;
        }
    }
`;

const Step = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    min-width: 64px;
`;

const circleStyles = {
    done: css`
        background: ${({ theme }) => theme.colors.ink};
        color: ${({ theme }) => theme.colors.inverse};
    `,
    current: css`
        background: ${({ theme }) => theme.colors.primary};
        color: ${({ theme }) => theme.colors.inverse};
        box-shadow: 0 0 0 5px ${({ theme }) => theme.colors.primarySoft};
    `,
    upcoming: css`
        background: ${({ theme }) => theme.colors.surface};
        color: ${({ theme }) => theme.colors.muted};
        border: 1.5px solid ${({ theme }) => theme.colors.border};
    `,
};

const Circle = styled.span<{ $state: StepState }>`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: 700;

    ${({ $state }) => circleStyles[$state]}
`;

const Label = styled.span<{ $state: StepState }>`
    font-size: ${({ theme }) => theme.fontSize.sm};
    font-weight: ${({ $state }) => ($state === 'current' ? 700 : 500)};
    color: ${({ theme, $state }) => ($state === 'upcoming' ? theme.colors.muted : theme.colors.text)};

    @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
        display: none;
    }
`;

const getState = (index: number, current: number): StepState => {
    if (index < current || current > FLOW_STEPS.length) return 'done';
    return index === current ? 'current' : 'upcoming';
};

export const Stepper = ({ current }: StepperProps) => (
    <List aria-label="Progresso do cadastro">
        {FLOW_STEPS.map((label, index) => {
            const position = index + 1;
            const state = getState(position, current);

            return (
                <Item key={label} aria-current={state === 'current' ? 'step' : undefined}>
                    <Step>
                        <Circle $state={state}>
                            {state === 'done' ? (
                                <Check size={16} strokeWidth={3} aria-hidden="true" />
                            ) : (
                                position
                            )}
                        </Circle>
                        <Label $state={state}>
                            {label}
                            {state === 'done' && <span className="sr-only"> (concluído)</span>}
                        </Label>
                    </Step>
                </Item>
            );
        })}
    </List>
);
