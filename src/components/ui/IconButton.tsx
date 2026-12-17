import type { ComponentProps, ReactNode } from 'react';
import styled from 'styled-components';
import { Button } from './Button';
import { Tooltip } from './Tooltip';

const Control = styled(Button)`
    width: 38px;
    min-width: 38px;
    padding: 0;
    flex-shrink: 0;
`;
export function IconButton({
    label,
    children,
    ...props
}: Omit<ComponentProps<typeof Button>, 'children' | 'aria-label'> & { label: string; children: ReactNode }) {
    const button = (
        <Control $variant="ghost" {...props} aria-label={label}>
            {children}
        </Control>
    );
    return props.disabled ? button : <Tooltip label={label}>{button}</Tooltip>;
}
