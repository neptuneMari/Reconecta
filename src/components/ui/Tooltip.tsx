import * as RadixTooltip from '@radix-ui/react-tooltip';
import type { ReactElement } from 'react';
import styled from 'styled-components';

const Content = styled(RadixTooltip.Content)`
    z-index: 1100;
    max-width: min(260px, calc(100vw - 24px));
    padding: 7px 10px;
    border-radius: 8px;
    background: ${({ theme }) => theme.colors.text};
    color: ${({ theme }) => theme.colors.surface};
    font-size: ${({ theme }) => theme.fontSize.xs};
    box-shadow: 0 4px 16px #0002;
    overflow-wrap: anywhere;
    pointer-events: none;
`;

export const TooltipProvider = RadixTooltip.Provider;

export function Tooltip({
    label,
    children,
    side = 'top',
}: {
    label: string;
    children: ReactElement;
    side?: 'top' | 'right' | 'bottom' | 'left';
}) {
    return (
        <RadixTooltip.Root>
            <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
            <RadixTooltip.Portal>
                <Content side={side} sideOffset={8} collisionPadding={12}>
                    {label}
                </Content>
            </RadixTooltip.Portal>
        </RadixTooltip.Root>
    );
}
