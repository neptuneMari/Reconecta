import { useState } from 'react';
import styled from 'styled-components';
const Trigger = styled.button`
    && {
        border: 0;
        background: transparent;
        color: inherit;
        text-align: left;
        padding: 4px 6px;
        border-radius: 6px;
        font-weight: 700;
        overflow-wrap: anywhere;
    }
    &&:hover {
        background: ${({ theme }) => theme.colors.background};
    }
`;
export function InlineEdit({ value, onSave }: { value: string; onSave: (value: string) => void }) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(value);
    const save = () => {
        if (draft.trim() && draft.trim() !== value) onSave(draft.trim());
        setEditing(false);
    };
    return editing ? (
        <input
            autoFocus
            aria-label="Editar título"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={save}
            onKeyDown={(e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    save();
                }
                if (e.key === 'Escape') {
                    e.preventDefault();
                    setEditing(false);
                }
            }}
        />
    ) : (
        <Trigger
            type="button"
            title="Editar título"
            onClick={() => {
                setDraft(value);
                setEditing(true);
            }}
        >
            {value}
        </Trigger>
    );
}
