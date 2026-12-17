import { useState } from 'react';
import { Bookmark, BookmarkPlus, ChevronDown, Star, X, Check } from 'lucide-react';
import styled from 'styled-components';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';
import { AnchoredPanel } from '../ui/AnchoredPanel';
import { useStoredState } from '../../hooks/useStoredState';
import { storageKey } from '../../services/storageNames';
import type { FiltroCanal, FiltroClientes, SortOption } from '../../utils/filtrosClientes';
import type { FiltroRapido, Periodo } from '../../utils/indicadoresClientes';
import type { FiltrosAvancados } from '../../utils/filtrosAvancados';
export interface VisaoSalva {
    status: FiltroClientes;
    channel: FiltroCanal;
    sort: SortOption;
    rapido: FiltroRapido;
    periodo: Periodo;
    possui?: 'whatsapp' | 'email';
    avancados: FiltrosAvancados;
    favoritos: boolean;
}
interface Preset {
    nome: string;
    filtros: VisaoSalva;
}
const parseArray = <T,>(raw: string | null): T[] => {
    try {
        const value = JSON.parse(raw ?? '[]');
        return Array.isArray(value) ? value : [];
    } catch {
        return [];
    }
};
const parsePresets = (raw: string | null) =>
    parseArray<Preset>(raw).filter((x) => x && typeof x.nome === 'string' && x.filtros?.avancados);
const Bar = styled.div`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin: 12px 0;
`;
const Favorite = styled(Button)<{ $active: boolean }>`
    && {
        color: ${({ $active, theme }) => ($active ? 'light-dark(#92400e,#fbbf24)' : theme.colors.text)};
        background: ${({ $active, theme }) => ($active ? '#F59E0B18' : theme.colors.surface)};
    }
    svg {
        color: light-dark(#b45309, #fbbf24);
    }
`;
const Count = styled.span`
    font-variant-numeric: tabular-nums;
    font-size: 12px;
    color: ${({ theme }) => theme.colors.muted};
`;
const SaveAnchor = styled.div`
    margin-left: auto;
    @media (max-width: 600px) {
        margin-left: 0;
    }
`;
const Heading = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-weight: 700;
`;
const Hint = styled.p`
    font-size: 13px;
    color: ${({ theme }) => theme.colors.muted};
    margin: 8px 0 16px;
`;
const Actions = styled.div`
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 16px;
    flex-wrap: wrap;
`;
const PresetRow = styled.div`
    display: flex;
    align-items: center;
    gap: 4px;
    & > :first-child {
        flex: 1;
        justify-content: flex-start;
        overflow-wrap: anywhere;
        min-width: 0;
        text-align: left;
    }
`;
export function PreferenciasClientes({
    atual,
    total,
    onFavoritos,
    onAplicar,
}: {
    atual: VisaoSalva;
    total: number;
    onFavoritos: () => void;
    onAplicar: (f: VisaoSalva) => void;
}) {
    const [presets, setPresets] = useStoredState(storageKey('clientes-filtros-salvos'), parsePresets);
    const [nome, setNome] = useState('');
    const [selecionado, setSelecionado] = useState('');
    const [panel, setPanel] = useState<'list' | 'save' | null>(null);
    const close = () => setPanel(null);
    return (
        <Bar>
            <Favorite
                $variant="secondary"
                $active={atual.favoritos}
                aria-pressed={atual.favoritos}
                onClick={onFavoritos}
            >
                <Star size={16} fill={atual.favoritos ? 'currentColor' : 'none'} /> Favoritos{' '}
                <Count>{total}</Count>
            </Favorite>
            <AnchoredPanel
                open={panel === 'list'}
                onClose={close}
                label="Filtros salvos"
                trigger={(id) => (
                    <Button
                        $variant="secondary"
                        aria-expanded={panel === 'list'}
                        aria-controls={panel === 'list' ? id : undefined}
                        onClick={() => setPanel(panel === 'list' ? null : 'list')}
                    >
                        <Bookmark size={16} color="#8B5CF6" /> Filtros salvos <ChevronDown size={14} />
                    </Button>
                )}
            >
                <Heading>Visualizações salvas</Heading>
                <Hint>Escolha uma combinação de filtros.</Hint>
                {!presets.length && (
                    <Hint>Nenhum filtro salvo. Salve a visualização atual para reutilizá-la.</Hint>
                )}
                {presets.map((p) => (
                    <PresetRow key={p.nome}>
                        <Button
                            $variant="ghost"
                            onClick={() => {
                                setSelecionado(p.nome);
                                onAplicar(p.filtros);
                                close();
                            }}
                        >
                            {p.nome}
                            {selecionado === p.nome && <Check size={14} />}
                        </Button>
                        <Button
                            $variant="ghost"
                            aria-label={`Remover filtro ${p.nome}`}
                            onClick={() => {
                                setPresets((old) => old.filter((x) => x.nome !== p.nome));
                                if (selecionado === p.nome) setSelecionado('');
                            }}
                        >
                            <X size={14} />
                        </Button>
                    </PresetRow>
                ))}
            </AnchoredPanel>
            <SaveAnchor>
                <AnchoredPanel
                    open={panel === 'save'}
                    onClose={close}
                    label="Salvar visualização"
                    trigger={(id) => (
                        <Button
                            $variant="secondary"
                            aria-expanded={panel === 'save'}
                            aria-controls={panel === 'save' ? id : undefined}
                            onClick={() => {
                                setNome('');
                                setPanel(panel === 'save' ? null : 'save');
                            }}
                        >
                            <BookmarkPlus size={16} /> Salvar filtro atual
                        </Button>
                    )}
                >
                    <Heading>
                        Salvar visualização{' '}
                        <Button $variant="ghost" aria-label="Fechar" onClick={close}>
                            <X size={16} />
                        </Button>
                    </Heading>
                    <Hint>Reutilize esta combinação de filtros sempre que precisar.</Hint>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            const n = nome.trim();
                            if (!n) return;
                            setPresets((old) => [
                                ...old.filter((p) => p.nome !== n),
                                { nome: n, filtros: atual },
                            ]);
                            setSelecionado(n);
                            setNome('');
                            close();
                        }}
                    >
                        <TextField
                            label="Nome da visualização"
                            placeholder="Ex.: Clientes aguardando retorno"
                            maxLength={50}
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                            required
                        />
                        <Actions>
                            <Button $variant="secondary" onClick={close}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={!nome.trim()}>
                                Salvar visualização
                            </Button>
                        </Actions>
                    </form>
                </AnchoredPanel>
            </SaveAnchor>
        </Bar>
    );
}
