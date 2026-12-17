import { useDeferredValue, useMemo, useState } from 'react';
import { Palette, Plus, Inbox } from 'lucide-react';
import styled from 'styled-components';
import { PageHeader } from '../layout/PageHeader';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { IconButton } from '../ui/IconButton';
import { TextField } from '../ui/TextField';
import { DateField } from '../ui/DateField';
import { SearchField } from '../ui/SearchField';
import { SelectField } from '../ui/SelectField';
import { Checkbox } from '../ui/Checkbox';
import { EmptyState } from '../ui/EmptyState';
import { Notice } from '../ui/Notice';
import { Modal } from '../ui/Modal';
import { TabelaDados } from '../ui/TabelaDados';
import { criarColunas } from '../ui/tabela';
import { Esqueleto } from '../ui/Esqueleto';
const Grid = styled.div`
    display: grid;
    gap: 16px;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
    & > section {
        min-width: 0;
    }
    h2 {
        margin-top: 0;
    }
`;
const Stack = styled.div`
    display: grid;
    gap: 12px;
`;
const Row = styled.div`
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
`;
type Sample = { id: string; name: string; total: number };
const col = criarColunas<Sample>();
const columns = [
    col.accessor('name', { header: 'Nome' }),
    col.accessor('total', { header: 'Total', meta: { align: 'right' } }),
];
export function DesignSystemPage() {
    const [query, setQuery] = useState('');
    const [volume, setVolume] = useState(1000);
    const deferredQuery = useDeferredValue(query);
    const sample = useMemo(
        () =>
            Array.from({ length: volume }, (_, i) => ({
                id: String(i + 1),
                name: `Registro fictício ${i + 1}`,
                total: i + 1,
            })),
        [volume],
    );
    const [dialog, setDialog] = useState(false);
    const rows = useMemo(
        () => sample.filter((row) => row.name.toLowerCase().includes(deferredQuery.toLowerCase())),
        [sample, deferredQuery],
    );
    return (
        <>
            <PageHeader
                title="Design System"
                description="Catálogo de desenvolvimento com dados fictícios."
                icon={Palette}
            />
            <Grid>
                <Card>
                    <h2>Controles</h2>
                    <Stack>
                        <TextField label="Nome" placeholder="Exemplo" />
                        <DateField label="Data" />
                        <SelectField label="Prioridade" defaultValue="Média">
                            <option>Alta</option>
                            <option>Média</option>
                            <option>Baixa</option>
                        </SelectField>
                        <label>
                            <Checkbox /> Selecionar exemplo
                        </label>
                        <Row>
                            <Button onClick={() => setDialog(true)}>Abrir modal</Button>
                            <Button $variant="secondary">Secundário</Button>
                            <IconButton label="Adicionar exemplo" onClick={() => setDialog(true)}>
                                <Plus size={18} aria-hidden="true" />
                            </IconButton>
                        </Row>
                    </Stack>
                </Card>
                <Card>
                    <h2>Estados</h2>
                    <Notice $tone="success">Exemplo de confirmação.</Notice>
                    <Notice $tone="danger">Exemplo de erro.</Notice>
                    <Esqueleto $w="70%" />
                    <EmptyState icon={<Inbox />} title="Nenhum registro" hint="Exemplo de estado vazio." />
                </Card>
                <Card>
                    <h2>Tabela compartilhada</h2>
                    <Stack>
                        <SelectField
                            label="Volume de registros fictícios"
                            value={volume}
                            onChange={(e) => setVolume(Number(e.target.value))}
                        >
                            <option value={1000}>1.000</option>
                            <option value={10000}>10.000</option>
                            <option value={50000}>50.000</option>
                        </SelectField>
                        <p role="status">
                            {rows.length.toLocaleString('pt-BR')} registros encontrados
                            {query !== deferredQuery ? ' · Atualizando…' : ''}
                        </p>
                        <SearchField
                            label="Filtrar exemplos"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                        <TabelaDados
                            columns={columns}
                            data={rows}
                            getRowId={(row) => row.id}
                            pageSize={10}
                            itemLabel="registros"
                            freezeFirstColumn
                        />
                    </Stack>
                </Card>
            </Grid>
            {dialog && (
                <Modal title="Exemplo de modal" onClose={() => setDialog(false)}>
                    <p>Este catálogo não modifica os dados dos clientes.</p>
                    <Button onClick={() => setDialog(false)}>Fechar</Button>
                </Modal>
            )}
        </>
    );
}
