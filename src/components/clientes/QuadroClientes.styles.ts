import styled from 'styled-components';
import type { CanalContato } from '../../types/cliente';

export const Board = styled.div`
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(248px, 1fr);
    gap: 12px;
    overflow-x: auto;
    padding: 2px 2px 12px;
    scrollbar-width: thin;
`;
export const Column = styled.section<{
    $isTarget: boolean;
    $canDrop: boolean;
    $tone: { background: string; text: string };
}>`
    display: flex;
    flex-direction: column;
    gap: 9px;
    min-height: 280px;
    padding: 10px;
    border: 1px solid ${({ theme, $isTarget }) => ($isTarget ? theme.colors.primary : theme.colors.border)};
    border-top: 3px solid ${({ $tone }) => $tone.text};
    border-radius: ${({ theme }) => theme.radius.lg};
    background: ${({ theme, $isTarget }) => ($isTarget ? theme.colors.primarySoft : theme.colors.surfaceMuted)};
    opacity: ${({ $canDrop }) => ($canDrop ? 1 : 0.55)};
    transition:
        background 180ms ease,
        border-color 180ms ease,
        opacity 180ms ease;
    h3 {
        display: flex;
        align-items: center;
        gap: 7px;
        margin: 0 0 4px;
        padding: 5px 2px;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }
    .stage-dot {
        width: 8px;
        height: 8px;
        flex: 0 0 8px;
        border-radius: 50%;
        background: ${({ $tone }) => $tone.text};
    }
    .stage-count {
        margin-left: auto;
        padding: 3px 8px;
        border-radius: 999px;
        font-variant-numeric: tabular-nums;
        background: ${({ $tone }) => $tone.background};
        color: ${({ $tone }) => $tone.text};
    }
`;
export const Card = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 2px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.colors.surface};
    box-shadow: ${({ theme }) => theme.shadow};
    transition:
        border-color 180ms ease,
        box-shadow 180ms ease,
        opacity 180ms ease;
    &:hover,
    &:focus-within {
        border-color: ${({ theme }) => theme.colors.borderStrong};
        box-shadow: ${({ theme }) => theme.shadowHover};
    }
    button {
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
    }
    .drag-handle {
        cursor: grab;
        touch-action: none;
        padding: 0;
        color: ${({ theme }) => theme.colors.muted};
    }
    .drag-handle:active {
        cursor: grabbing;
    }
    .open-client {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 11px;
        text-align: left;
        cursor: grab;
        touch-action: none;
        user-select: none;
    }
    .open-client:active {
        cursor: grabbing;
    }
    small {
        display: flex;
        align-items: center;
        gap: 5px;
        color: ${({ theme }) => theme.colors.muted};
        font-size: ${({ theme }) => theme.fontSize.xs};
        overflow-wrap: anywhere;
    }
    .updated {
        border-top: 1px solid ${({ theme }) => theme.colors.border};
        padding-top: 7px;
        width: 100%;
    }
`;
export const CardHeading = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    strong {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
        font-size: ${({ theme }) => theme.fontSize.sm};
    }
    > svg {
        flex-shrink: 0;
        color: ${({ theme }) => theme.colors.muted};
    }
`;
export const CardMeta = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
`;
export const Channel = styled.span<{ $channel: CanalContato }>`
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 7px;
    border-radius: 999px;
    font-size: ${({ theme }) => theme.fontSize.xs};
    color: ${({ theme, $channel }) => ($channel === 'WhatsApp' ? theme.colors.success : $channel === 'E-mail' ? 'light-dark(#2849A8, #9DB2F2)' : theme.colors.muted)};
    background: ${({ theme, $channel }) => ($channel === 'WhatsApp' ? theme.colors.whatsappSoft : $channel === 'E-mail' ? 'light-dark(#E8EEFB, #172A45)' : theme.colors.surfaceMuted)};
`;
export const ReturnLabel = styled.span`
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: ${({ theme }) => theme.fontSize.xs};
    color: ${({ theme }) => theme.colors.warning};
    background: ${({ theme }) => theme.colors.warningBg};
    padding: 5px 7px;
    border-radius: 6px;
`;
export const More = styled.p`
    margin: 0;
    padding: 18px 8px;
    border: 1px dashed ${({ theme }) => theme.colors.borderStrong};
    border-radius: 8px;
    font-size: ${({ theme }) => theme.fontSize.xs};
    color: ${({ theme }) => theme.colors.muted};
    text-align: center;
`;
export const Hint = styled.p`
    margin: 0 0 12px;
    font-size: ${({ theme }) => theme.fontSize.sm};
    color: ${({ theme }) => theme.colors.muted};
`;
