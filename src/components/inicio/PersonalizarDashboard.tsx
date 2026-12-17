import { useState } from 'react';
import { ArrowDown, ArrowUp, SlidersHorizontal } from 'lucide-react';
import styled from 'styled-components';
import {
    dashboardBlocks,
    dashboardKpis,
    defaultDashboardLayout,
    type DashboardLayout,
} from './dashboardLayout';
const Panel = styled.section`
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 12px;
    background: ${({ theme }) => theme.colors.surface};
    padding: 12px 16px;
    button {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 10px;
        border-radius: 8px;
        border: 1px solid ${({ theme }) => theme.colors.border};
        background: ${({ theme }) => theme.colors.surface};
        color: ${({ theme }) => theme.colors.text};
        cursor: pointer;
    }
    button:disabled {
        opacity: 0.4;
        cursor: default;
    }
    ul {
        list-style: none;
        padding: 0;
        margin: 12px 0;
    }
    li {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 0;
        border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    }
    label {
        display: flex;
        align-items: center;
        gap: 8px;
        flex: 1;
    }
`;
export function PersonalizarDashboard({
    value,
    onChange,
}: {
    value: DashboardLayout;
    onChange: (value: DashboardLayout) => void;
}) {
    const [open, setOpen] = useState(false);
    const move = (index: number, delta: number) => {
        const order = [...value.order];
        [order[index], order[index + delta]] = [order[index + delta], order[index]];
        onChange({ ...value, order });
    };
    return (
        <Panel aria-label="Personalização do painel">
            <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
                <SlidersHorizontal size={16} /> Personalizar painel
            </button>
            {open && (
                <>
                    <p>Escolha os blocos visíveis e sua ordem. As preferências são salvas neste navegador.</p>
                    <ul>
                        {value.order.map((id, index) => {
                            const label = dashboardBlocks.find((b) => b[0] === id)?.[1] ?? id;
                            return (
                                <li key={id}>
                                    <label>
                                        <input
                                            type="checkbox"
                                            checked={!value.hidden.includes(id)}
                                            onChange={(e) =>
                                                onChange({
                                                    ...value,
                                                    hidden: e.target.checked
                                                        ? value.hidden.filter((x) => x !== id)
                                                        : [...value.hidden, id],
                                                })
                                            }
                                        />
                                        {label}
                                    </label>
                                    <button
                                        type="button"
                                        disabled={index === 0}
                                        aria-label={`Subir ${label}`}
                                        onClick={() => move(index, -1)}
                                    >
                                        <ArrowUp size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        disabled={index === value.order.length - 1}
                                        aria-label={`Descer ${label}`}
                                        onClick={() => move(index, 1)}
                                    >
                                        <ArrowDown size={16} />
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                    <h3>Indicadores individuais</h3>
                    <ul>
                        {dashboardKpis.map(([id, label]) => (
                            <li key={id}>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={!value.hiddenKpis.includes(id)}
                                        onChange={(e) =>
                                            onChange({
                                                ...value,
                                                hiddenKpis: e.target.checked
                                                    ? value.hiddenKpis.filter((x) => x !== id)
                                                    : [...value.hiddenKpis, id],
                                            })
                                        }
                                    />
                                    {label}
                                </label>
                            </li>
                        ))}
                    </ul>
                    <button type="button" onClick={() => onChange(defaultDashboardLayout())}>
                        Restaurar padrão
                    </button>
                </>
            )}
        </Panel>
    );
}
