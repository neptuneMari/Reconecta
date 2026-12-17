import { TabelaDados } from '../ui/TabelaDados';
import { criarColunas } from '../ui/tabela';
import { useState, type CSSProperties } from 'react';
import styled from 'styled-components';
import {
    UsersRound,
    Send,
    UserRoundCheck,
    Clock,
    Search,
    CalendarDays,
    ChevronRight,
    SlidersHorizontal,
} from 'lucide-react';
import type { Cliente } from '../../types/cliente';
import { useAcoesClientes } from '../../context/useAcoesClientes';
import { formatOptionalPhone } from '../../utils/telefone';
import { hasEmail } from '../../utils/clientes';
import { FichaCompleta } from '../clientes/FichaCompleta';
import { Modal } from '../ui/Modal';
const colunaTabela = criarColunas<Cliente>();
const initials = (name: string) =>
    name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((v) => v[0]?.toUpperCase())
        .join('');
const avatarColor = (name: string) =>
    ['#2563eb', '#7c3aed', '#0f766e', '#be185d'][
        Array.from(name).reduce((n, c) => n + c.charCodeAt(0), 0) % 4
    ];
const Panel = styled.div`
    display: grid;
    gap: 18px;
    min-width: 0;
    .metrics {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
        gap: 14px;
    }
    .card,
    .table,
    .filters {
        background: ${({ theme }) => theme.colors.surface};
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 12px;
        padding: 18px;
        min-width: 0;
    }
    .card {
        display: flex;
        align-items: center;
        gap: 14px;
    }
    .card svg {
        color: ${({ theme }) => theme.colors.primary};
    }
    .card strong {
        display: block;
        font-size: 26px;
    }
    small {
        color: ${({ theme }) => theme.colors.muted};
    }
    .filters {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
        align-items: center;
    }
    label {
        display: grid;
        gap: 6px;
        font-size: 13px;
    }
    input,
    select,
    button {
        font: inherit;
        color: inherit;
        background: ${({ theme }) => theme.colors.surface};
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 8px;
        padding: 10px;
    }
    button {
        cursor: pointer;
    }
    button.primary {
        background: ${({ theme }) => theme.colors.primary};
        color: white;
        border: 0;
    }
    button:disabled {
        opacity: 0.5;
        cursor: default;
    }
    .portfolio {
        display: grid;
        gap: 14px;
    }
    .portfolio h2 {
        font-size: 16px;
        margin: 0;
    }
    .summary button {
        flex: 1;
        min-width: 160px;
        text-align: left;
        padding: 14px;
    }
    .summary button b {
        margin-left: auto;
        font-size: 20px;
    }
    .summary button[aria-pressed='true'] {
        border-color: ${({ theme }) => theme.colors.primary};
    }
    .stage {
        display: inline-block;
        border-radius: 20px;
        padding: 5px 10px;
        font-size: 12px;
        font-weight: 600;
        background: #dcebe2;
        color: #17623c;
    }
    .stage.forwarded {
        background: #dce7fa;
        color: #244c88;
    }
    .filters label {
        flex: 1;
        min-width: 150px;
    }
    .filters input,
    .filters select {
        width: 100%;
    }
    .table {
        overflow: auto;
    }
    table {
        width: 100%;
        border-collapse: separate;
        min-width: 650px;
    }
    th,
    td {
        text-align: left;
        padding: 14px 10px;
        border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    }
    th {
        font-size: 12px;
        color: ${({ theme }) => theme.colors.muted};
    }
    td {
        font-size: 14px;
    }
    .actions {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
    }
    .empty {
        padding: 28px;
        text-align: center;
    }
    .summary {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
    }
    .summary button {
        display: flex;
        gap: 12px;
        align-items: center;
    }

    .metric-icon,
    .avatar {
        display: grid;
        place-items: center;
        flex-shrink: 0;
        border-radius: 12px;
        width: 46px;
        height: 46px;
    }
    .metric-icon {
        background: color-mix(in srgb, var(--accent) 13%, transparent);
        color: var(--accent);
    }
    .metric-icon svg {
        color: inherit;
    }
    .card strong {
        font-size: 30px;
        line-height: 1.25;
    }
    .card small {
        font-weight: 500;
    }
    .avatar {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--avatar) 18%, transparent);
        color: var(--avatar);
        font-size: 12px;
        font-weight: 700;
    }
    .identity {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    .identity small {
        display: block;
        margin-top: 3px;
    }
    .summary {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    }
    .summary button {
        display: grid;
        grid-template-columns: auto 1fr auto;
        gap: 10px;
        align-items: center;
        background: ${({ theme }) => theme.colors.surfaceMuted};
    }
    .summary button b {
        font-size: 24px;
    }
    .summary button small {
        display: block;
        font-size: 11px;
    }
    .share {
        grid-column: 1/-1;
        height: 5px;
        border-radius: 8px;
        background: ${({ theme }) => theme.colors.border};
        overflow: hidden;
    }
    .share span {
        display: block;
        height: 100%;
        background: var(--avatar);
        border-radius: 8px;
    }
    .table {
        padding: 18px;
    }
    .table-heading {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 16px;
    }
    .count {
        background: ${({ theme }) => theme.colors.surfaceMuted};
        border-radius: 20px;
        padding: 3px 9px;
        font-size: 12px;
    }
    th {
        background: ${({ theme }) => theme.colors.surfaceMuted};
        font-weight: 600;
    }
    th:first-child {
        border-radius: 8px 0 0 8px;
    }
    th:last-child {
        border-radius: 0 8px 8px 0;
    }
    tbody tr:hover {
        background: ${({ theme }) => theme.colors.surfaceMuted};
    }
    .stage {
        background: color-mix(in srgb, #16a34a 15%, transparent);
        color: #16a34a;
    }
    .stage.forwarded {
        background: color-mix(in srgb, #3b82f6 15%, transparent);
        color: #3b82f6;
    }
    .stage:before {
        content: '●';
        margin-right: 6px;
        font-size: 9px;
    }
    .date {
        display: inline-flex;
        align-items: center;
        gap: 6px;
    }
    .muted {
        color: ${({ theme }) => theme.colors.muted};
    }
    .actions button:not(.primary) {
        border-color: transparent;
    }
    .actions button:hover,
    .summary button:hover {
        border-color: ${({ theme }) => theme.colors.primary};
    }
    .actions button {
        display: inline-flex;
        align-items: center;
        gap: 4px;
    }
    .filter-title {
        display: flex;
        align-items: center;
        gap: 8px;
        color: ${({ theme }) => theme.colors.muted};
    }
    .filters {
        align-items: end;
    }
    .filters button {
        white-space: nowrap;
    }
`;
export function EspecialistasPage({ clientes }: { clientes: Cliente[] }) {
    const acoes = useAcoesClientes();
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState('');
    const [person, setPerson] = useState('');
    const [selected, setSelected] = useState<string>();
    const [assign, setAssign] = useState<string>();
    const [name, setName] = useState('');
    const base = clientes.filter(
        (c) =>
            !['Não deseja contato', 'Sem contato', 'Lead não qualificado'].includes(c.status) &&
            (c.response === 'Interessado' || c.response === 'Encaminhado ao especialista'),
    );
    const forwarded = base.filter((c) => c.response === 'Encaminhado ao especialista');
    const people = [
        ...new Set(forwarded.map((c) => c.specialist?.trim()).filter((v): v is string => Boolean(v))),
    ].sort();
    const visible = base.filter(
        (c) =>
            (!query ||
                [c.name, c.phone, c.email, c.specialist].some((v) =>
                    v?.toLowerCase().includes(query.toLowerCase()),
                )) &&
            (!filter || c.response === filter) &&
            (!person || (person === '__none' ? !c.specialist?.trim() : c.specialist?.trim() === person)),
    );
    const current = clientes.find((c) => c.id === selected);
    const target = base.find((c) => c.id === assign);
    const metrics = [
        { label: 'Interessados', value: base.length - forwarded.length, Icon: UsersRound },
        { label: 'Encaminhados', value: forwarded.length, Icon: Send },
        {
            label: 'Com especialista',
            value: forwarded.filter((c) => c.specialist?.trim()).length,
            Icon: UserRoundCheck,
        },
        {
            label: 'Sem especialista',
            value: forwarded.filter((c) => !c.specialist?.trim()).length,
            Icon: Clock,
        },
    ];
    return (
        <Panel>
            <div className="metrics">
                {metrics.map(({ label, value, Icon }, i) => (
                    <div className="card" key={label}>
                        <span
                            className="metric-icon"
                            style={
                                {
                                    '--accent': ['#16a34a', '#3b82f6', '#8b5cf6', '#d97706'][i],
                                } as CSSProperties
                            }
                        >
                            <Icon size={24} />
                        </span>
                        <div>
                            <small>{label}</small>
                            <strong>{value}</strong>
                        </div>
                    </div>
                ))}
            </div>
            <div className="filters">
                <span className="filter-title">
                    <SlidersHorizontal size={18} />
                </span>
                <label>
                    <span className="filter-title">
                        <Search size={14} /> Buscar cliente
                    </span>
                    <input
                        placeholder="Nome, telefone ou e-mail"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </label>
                <label>
                    Etapa
                    <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                        <option value="">Todas</option>
                        <option>Interessado</option>
                        <option>Encaminhado ao especialista</option>
                    </select>
                </label>
                <label>
                    Especialista
                    <select value={person} onChange={(e) => setPerson(e.target.value)}>
                        <option value="">Todos</option>
                        <option value="__none">Sem especialista</option>
                        {people.map((p) => (
                            <option key={p}>{p}</option>
                        ))}
                    </select>
                </label>
                <button
                    onClick={() => {
                        setQuery('');
                        setFilter('');
                        setPerson('');
                    }}
                >
                    Limpar filtros
                </button>
            </div>
            <div className="card portfolio">
                <h2>Carteira por especialista</h2>
                <div className="summary">
                    {people.length ? (
                        people.map((p) => (
                            <button
                                key={p}
                                aria-pressed={person === p}
                                onClick={() => {
                                    setPerson(p);
                                    setFilter('Encaminhado ao especialista');
                                }}
                            >
                                <span
                                    className="avatar"
                                    style={{ '--avatar': avatarColor(p) } as CSSProperties}
                                >
                                    {initials(p)}
                                </span>
                                <span>
                                    {p}
                                    <small>Clientes encaminhados</small>
                                </span>
                                <b>{forwarded.filter((c) => c.specialist?.trim() === p).length}</b>
                                <span
                                    className="share"
                                    style={{ '--avatar': avatarColor(p) } as CSSProperties}
                                >
                                    <span
                                        style={{
                                            width: `${(forwarded.filter((c) => c.specialist?.trim() === p).length / Math.max(1, forwarded.length)) * 100}%`,
                                        }}
                                    />
                                </span>
                            </button>
                        ))
                    ) : (
                        <small>Nenhum especialista atribuído ainda.</small>
                    )}
                </div>
            </div>
            <div className="table">
                <div className="table-heading">
                    <strong>Clientes para acompanhamento</strong>
                    <span className="count">{visible.length}</span>
                </div>
                <TabelaDados
                    columns={[
                        colunaTabela.display({
                            id: 'col0',
                            header: 'Cliente',
                            cell: ({ row }) => {
                                const c = row.original;
                                return (
                                    <>
                                        <div className="identity">
                                            <span
                                                className="avatar"
                                                style={{ '--avatar': avatarColor(c.name) } as CSSProperties}
                                            >
                                                {initials(c.name)}
                                            </span>
                                            <span>
                                                <b>{c.name}</b>
                                                <small>
                                                    {formatOptionalPhone(
                                                        c.phone,
                                                        c.email || 'Sem contato cadastrado',
                                                    )}
                                                </small>
                                            </span>
                                        </div>
                                    </>
                                );
                            },
                        }),
                        colunaTabela.display({
                            id: 'col1',
                            header: 'Etapa',
                            cell: ({ row }) => {
                                const c = row.original;
                                return (
                                    <>
                                        <span
                                            className={
                                                c.response === 'Interessado' ? 'stage' : 'stage forwarded'
                                            }
                                        >
                                            {c.response === 'Interessado' ? 'Interessado' : 'Encaminhado'}
                                        </span>
                                    </>
                                );
                            },
                        }),
                        colunaTabela.display({
                            id: 'col2',
                            header: 'Especialista',
                            cell: ({ row }) => {
                                const c = row.original;
                                return (
                                    <>
                                        {c.response === 'Encaminhado ao especialista' &&
                                        c.specialist?.trim() ? (
                                            <span className="identity">
                                                <span
                                                    className="avatar"
                                                    style={
                                                        {
                                                            '--avatar': avatarColor(c.specialist),
                                                        } as CSSProperties
                                                    }
                                                >
                                                    {initials(c.specialist)}
                                                </span>
                                                {c.specialist}
                                            </span>
                                        ) : (
                                            <span className="muted">
                                                {c.response === 'Interessado' ? '—' : 'Não atribuído'}
                                            </span>
                                        )}
                                    </>
                                );
                            },
                        }),
                        colunaTabela.display({
                            id: 'col3',
                            header: 'Retorno',
                            cell: ({ row }) => {
                                const c = row.original;
                                return (
                                    <>
                                        <span className="date">
                                            <CalendarDays size={15} />
                                            {c.nextFollowUpAt
                                                ? new Date(
                                                      c.nextFollowUpAt.slice(0, 10) + 'T12:00:00',
                                                  ).toLocaleDateString('pt-BR')
                                                : 'Sem data'}
                                        </span>
                                    </>
                                );
                            },
                        }),
                        colunaTabela.display({
                            id: 'col4',
                            header: 'Ações',
                            cell: ({ row }) => {
                                const c = row.original;
                                return (
                                    <>
                                        <div className="actions">
                                            <button onClick={() => setSelected(c.id)}>
                                                Ver ficha <ChevronRight size={14} />
                                            </button>
                                            <button
                                                className="primary"
                                                onClick={() => {
                                                    setAssign(c.id);
                                                    setName(c.specialist || '');
                                                }}
                                            >
                                                {c.response === 'Interessado' ? 'Encaminhar' : 'Atribuir'}
                                            </button>
                                        </div>
                                    </>
                                );
                            },
                        }),
                    ]}
                    data={visible}
                    getRowId={(row) => row.id}
                    pageSize={15}
                    itemLabel="clientes"
                    freezeLastColumn
                />
                {!visible.length && <div className="empty">Nenhum cliente encontrado.</div>}
            </div>
            {target && (
                <Modal title="Atribuir especialista" onClose={() => setAssign(undefined)}>
                    <Panel>
                        <p>
                            Registrar encaminhamento de {target.name}. O envio ao especialista é feito fora do
                            sistema.
                        </p>
                        <label>
                            Nome do especialista
                            <input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Nome completo"
                            />
                        </label>
                        <div className="actions">
                            <button onClick={() => setAssign(undefined)}>Cancelar</button>
                            <button
                                className="primary"
                                disabled={!name.trim()}
                                onClick={() => {
                                    acoes.setResponse(target.id, 'Encaminhado ao especialista', name.trim());
                                    setAssign(undefined);
                                }}
                            >
                                Registrar encaminhamento
                            </button>
                        </div>
                    </Panel>
                </Modal>
            )}
            {current && (
                <Modal drawer title="Perfil do cliente" onClose={() => setSelected(undefined)}>
                    <FichaCompleta
                        key={current.id}
                        inDrawer
                        cliente={current}
                        isPhoneTaken={(phone, id) => clientes.some((c) => c.id !== id && c.phone === phone)}
                        isEmailTaken={(email, id) => clientes.some((c) => c.id !== id && hasEmail(c, email))}
                        onBack={() => setSelected(undefined)}
                    />
                </Modal>
            )}
        </Panel>
    );
}
