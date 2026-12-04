import { useEffect, useRef, type ReactNode } from 'react';
import { Description, Title } from './PainelFluxo.styles';

interface PainelFluxoProps {
    title: string;
    description?: ReactNode;
    children: ReactNode;
    autoFocusTitle?: boolean;
}

export const PainelFluxo = ({ title, description, children, autoFocusTitle = true }: PainelFluxoProps) => {
    const titleRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        if (autoFocusTitle) titleRef.current?.focus({ preventScroll: true });
    }, [title, autoFocusTitle]);

    return (
        <section aria-labelledby="flow-panel-title">
            <Title id="flow-panel-title" ref={titleRef} tabIndex={-1}>
                {title}
            </Title>
            {description && <Description>{description}</Description>}
            {children}
        </section>
    );
};
