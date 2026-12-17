import { css } from 'styled-components';
import type { PointerEvent } from 'react';

export function moverSpotlight(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return;
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
}

export const spotlight = css`
    @media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
        &:hover {
            background-image: radial-gradient(
                220px circle at var(--spot-x, 50%) var(--spot-y, 50%),
                color-mix(in srgb, ${({ theme }) => theme.colors.primary} 5%, transparent),
                transparent 85%
            );
        }
    }
`;
