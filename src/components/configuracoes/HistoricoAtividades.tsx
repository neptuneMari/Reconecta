import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { Cliente, TipoEvento } from '../../types/cliente';
import { formatDateTime } from '../../utils/format';
import { getAtividadesRecentes, type ItemAtividade } from '../../utils/relatorios';
import { EventIcon } from '../ui/EventIcon';
import { TabelaDados } from '../ui/TabelaDados';
import { criarColunas } from '../ui/tabela';
import { TextField } from '../ui/TextField';
import { NativeSelect } from './formStyles';
import { Atividade, Filtros, LinkCliente } from './HistoricoAtividades.styles';
import { Text } from './PainelDados.styles';
import { normalizeText } from '../../utils/busca';

const TIPOS: { id: TipoEvento | 'todos'; label: string }[] = [
    { id: 'todos', label: 'Todas as atividades' },
    { id: 'whatsapp', label: 'WhatsApp enviado' },
    { id: 'email', label: 'E-mail enviado' },
    { id: 'ligacao', label: 'Ligações' },
    { id: 'resposta', label: 'Respostas registradas' },
    { id: 'edicao', label: 'Alterações no cadastro' },
    { id: 'cadastro', label: 'Clientes cadastrados' },
    { id: 'importacao', label: 'Importações' },
    { id: 'bloqueio', label: 'Pediram para sair' },
    { id: 'sem-contato', label: 'Sem contato' },
];

const coluna = criarColunas<ItemAtividade>();

export const HistoricoAtividades = ({
    clientes,
    onOpenCliente,
}: {
    clientes: Cliente[];
    onOpenCliente: (id: string) => void;
}) => {
    const [tipo, setTipo] = useState<TipoEvento | 'todos'>('todos');
    const [busca, setBusca] = useState('');
    const todas = useMemo(() => getAtividadesRecentes(clientes, Number.POSITIVE_INFINITY), [clientes]);
    const visiveis = useMemo(() => {
        const termo = normalizeText(busca.trim());
        return todas.filter(
            (item) =>
                (tipo === 'todos' || item.type === tipo) &&
                (!termo || normalizeText(`${item.nomeCliente} ${item.description}`).includes(termo)),
        );
    }, [todas, tipo, busca]);

    const colunas = useMemo(
        () => [
            coluna.accessor('date', {
                header: 'Quando',
                sortFn: 'text',
                meta: { width: '170px' },
                cell: ({ getValue }) => formatDateTime(getValue()),
            }),
            coluna.accessor('nomeCliente', {
                header: 'Cliente',
                sortFn: 'text',
                cell: ({ row: { original } }) => (
                    <LinkCliente type="button" onClick={() => onOpenCliente(original.clienteId)}>
                        {original.nomeCliente}
                    </LinkCliente>
                ),
            }),
            coluna.accessor('description', {
                header: 'O que aconteceu',
                enableSorting: false,
                cell: ({ row: { original } }) => (
                    <Atividade>
                        <EventIcon type={original.type} size={14} />
                        {original.description}
                    </Atividade>
                ),
            }),
        ],
        [onOpenCliente],
    );

    return (
        <>
            <Text>
                Cada envio, resposta, ligação e alteração fica registrado na ficha do cliente. Aqui estão
                todos juntos, para conferir o que foi feito e quando.
            </Text>
            <Filtros>
                <TextField
                    label="Buscar"
                    icon={<Search size={18} />}
                    placeholder="Cliente ou atividade"
                    value={busca}
                    onChange={({ target }) => setBusca(target.value)}
                />
                <label>
                    Tipo
                    <NativeSelect
                        value={tipo}
                        onChange={({ target }) => setTipo(target.value as TipoEvento | 'todos')}
                    >
                        {TIPOS.map(({ id, label }) => (
                            <option key={id} value={id}>
                                {label}
                            </option>
                        ))}
                    </NativeSelect>
                </label>
            </Filtros>
            <TabelaDados
                key={`${tipo}-${busca}`}
                columns={colunas}
                data={visiveis}
                getRowId={({ id, clienteId }) => `${clienteId}-${id}`}
                initialSorting={[{ id: 'date', desc: true }]}
                pageSize={20}
                itemLabel="atividades"
            />
        </>
    );
};
