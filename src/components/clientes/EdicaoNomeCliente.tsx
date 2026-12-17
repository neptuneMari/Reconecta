import { useState } from 'react';
import styled from 'styled-components';
import { toast } from 'sonner';
import { Pencil } from 'lucide-react';
import { Tooltip } from '../ui/Tooltip';
const Trigger = styled.button`
    && {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        font-weight: 600;
        padding: 4px 6px;
        border-radius: 6px;
        text-align: left;
    }
    svg {
        opacity: 0;
        transition: opacity 150ms ease;
    }
    @media (hover: none) {
        svg {
            opacity: 0.65;
        }
    }
    &:hover,
    &:focus-visible {
        background: ${({ theme }) => theme.colors.background};
    }
    &:hover svg,
    &:focus-visible svg {
        opacity: 1;
    }
`;
const Editor = styled.form`
    display: flex;
    flex-direction: column;
    gap: 4px;
    input {
        width: 180px;
        max-width: 100%;
        font: inherit;
    }
    small {
        color: ${({ theme }) => theme.colors.muted};
        white-space: normal;
    }
`;
export function EdicaoNomeCliente({
    nome,
    onSave,
}: {
    nome: string;
    onSave: (nome: string) => Promise<boolean>;
}) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(nome);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    async function save() {
        if (busy) return;
        const next = draft.trim();
        if (!next) {
            setError('Informe um nome.');
            return;
        }
        if (next === nome) {
            setEditing(false);
            return;
        }
        setBusy(true);
        setError('');
        try {
            if (await onSave(next)) {
                setEditing(false);
                toast.success('Nome atualizado.');
            } else setError('Não foi possível salvar.');
        } catch {
            setError('Não foi possível salvar.');
        } finally {
            setBusy(false);
        }
    }
    return editing ? (
        <Editor
            onSubmit={(e) => {
                e.preventDefault();
                void save();
            }}
        >
            <input
                autoFocus
                aria-label="Nome do cliente"
                value={draft}
                disabled={busy}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Escape' && !busy) {
                        e.stopPropagation();
                        setEditing(false);
                    }
                }}
            />
            <small role={error ? 'alert' : 'status'}>
                {error || (busy ? 'Salvando…' : 'Enter para salvar · Esc para cancelar')}
            </small>
        </Editor>
    ) : (
        <Tooltip label="Editar nome">
            <Trigger
                type="button"
                aria-label={`Editar nome: ${nome}`}
                onClick={() => {
                    setDraft(nome);
                    setError('');
                    setEditing(true);
                }}
            >
                {nome}
                <Pencil size={12} aria-hidden="true" />
            </Trigger>
        </Tooltip>
    );
}
