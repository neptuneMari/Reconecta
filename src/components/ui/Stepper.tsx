import { Check } from 'lucide-react';
import { List, Item, Step, Circle, Label, type StepState } from './Stepper.styles';

const FLOW_STEPS = ['Identificação', 'Contato', 'Envio'] as const;

interface StepperProps {
    current: number;
}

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
