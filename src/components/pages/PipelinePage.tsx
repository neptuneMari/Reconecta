import { useState } from 'react';
import styled from 'styled-components';
import { useAcoesClientes } from '../../context/useAcoesClientes';
import type { Cliente } from '../../types/cliente';
import { getColunaQuadro, COLUNAS_QUADRO } from '../../utils/indicadores';
import { hasEmail } from '../../utils/clientes';
import { QuadroClientes } from '../clientes/QuadroClientes';
import { FichaCompleta } from '../clientes/FichaCompleta';
import { Modal } from '../ui/Modal';

const Filters = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 20px;
    padding: 16px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    background: ${({ theme }) => theme.colors.surface};
    border-radius: 12px;
    label {
        display: grid;
        gap: 6px;
        font-size: 13px;
        flex: 1 1 160px;
    }
    input,
    select {
        min-width: 0;
        width: 100%;
        padding: 10px;
        font: inherit;
        color: inherit;
        background: ${({ theme }) => theme.colors.surface};
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: 8px;
    }
`;
const Container = styled.div`
    min-width: 0;
    max-width: 100%;
    overflow: hidden;
`;
export function PipelinePage({ clientes }: { clientes: Cliente[] }) {
    const acoes = useAcoesClientes();
    const [query, setQuery] = useState('');
    const [channel, setChannel] = useState('');
    const [responsible, setResponsible] = useState('');
    const [stage, setStage] = useState('');
    const [selectedId, setSelectedId] = useState<string>();
    const selected = clientes.find((c) => c.id === selectedId);
    const people = [
        ...new Set(clientes.map((c) => c.responsible).filter((v): v is string => Boolean(v))),
    ].sort();
    const visible = clientes.filter(
        (c) =>
            getColunaQuadro(c) &&
            (!query ||
                [c.name, c.email, c.phone].some((v) => v?.toLowerCase().includes(query.toLowerCase()))) &&
            (!channel || c.channel === channel) &&
            (!responsible || c.responsible === responsible) &&
            (!stage || getColunaQuadro(c) === stage),
    );
    return (
        <Container>
            <Filters>
                <label>
                    Buscar cliente
                    <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Nome, telefone ou e-mail"
                    />
                </label>
                <label>
                    Canal
                    <select value={channel} onChange={(e) => setChannel(e.target.value)}>
                        <option value="">Todos</option>
                        {['WhatsApp', 'E-mail', 'Nenhum'].map((v) => (
                            <option key={v}>{v}</option>
                        ))}
                    </select>
                </label>
                <label>
                    Responsável
                    <select value={responsible} onChange={(e) => setResponsible(e.target.value)}>
                        <option value="">Todos</option>
                        {people.map((v) => (
                            <option key={v}>{v}</option>
                        ))}
                    </select>
                </label>
                <label>
                    Etapa
                    <select value={stage} onChange={(e) => setStage(e.target.value)}>
                        <option value="">Todas</option>
                        {COLUNAS_QUADRO.map((v) => (
                            <option key={v.id} value={v.id}>
                                {v.title}
                            </option>
                        ))}
                    </select>
                </label>
            </Filters>
            <p>
                {visible.length} clientes no pipeline · contatos bloqueados, sem contato e não qualificados
                ficam na lista de clientes.
            </p>
            <QuadroClientes
                clientes={visible}
                todosClientes={clientes}
                onSelect={setSelectedId}
                onSetResponse={acoes.setResponse}
                onSchedule={acoes.agendarRetorno}
            />
            {selected && (
                <Modal drawer title="Perfil do cliente" onClose={() => setSelectedId(undefined)}>
                    <FichaCompleta
                        key={selected.id}
                        inDrawer
                        cliente={selected}
                        isPhoneTaken={(phone, id) => clientes.some((c) => c.id !== id && c.phone === phone)}
                        isEmailTaken={(email, id) => clientes.some((c) => c.id !== id && hasEmail(c, email))}
                        onBack={() => setSelectedId(undefined)}
                    />
                </Modal>
            )}
        </Container>
    );
}
