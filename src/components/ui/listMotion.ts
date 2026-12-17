import { css, keyframes } from 'styled-components';

const enter = keyframes`
    from { opacity: 0; translate: 0 5px; }
    to { opacity: 1; translate: 0 0; }
`;

// Independent translate avoids overriding drag-and-drop transforms.
export const listEntrance = css`
    @media (prefers-reduced-motion: no-preference) {
        animation: ${enter} 180ms cubic-bezier(0.16, 1, 0.3, 1) both;
    }
`;
