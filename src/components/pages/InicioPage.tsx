import { ResumoOperacao } from '../inicio/ResumoOperacao';
import { BentoGrid } from '../ui/BentoGrid';
import { PersonalizarDashboard } from '../inicio/PersonalizarDashboard';
import { parseDashboardLayout, type DashboardBlock } from '../inicio/dashboardLayout';
import { useMemo, type ReactNode } from 'react';
import { useStoredState } from '../../hooks/useStoredState';
import { storageKey } from '../../services/storageNames';
import { FiltroDashboard } from '../inicio/DashboardPeriodSelector';
import { clientesAtivosNoPeriodo, lerPeriodoDashboard } from '../inicio/dashboardFilters';
import type { Cliente } from '../../types/cliente';
import { AtividadesRecentes } from '../inicio/AtividadesRecentes';
import { GraficoEvolucao } from '../inicio/GraficoEvolucao';
import { CartaoCanais } from '../inicio/CartaoCanais';
import { CartaoFunil } from '../inicio/CartaoFunil';
import { CartaoTempoEconomizado } from '../inicio/CartaoTempoEconomizado';
import { AvisoSemClientes } from '../inicio/AvisoSemClientes';
import { CartoesIndicadores } from '../inicio/CartoesIndicadores';
import { CartaoFila } from '../inicio/CartaoFila';
import { MinhaPrioridade } from '../inicio/MinhaPrioridade';
import { ProximosCompromissos } from '../inicio/ProximosCompromissos';
import { EsqueletoCartoes } from '../ui/Esqueleto';
import { Column, Page, Row } from './InicioPage.styles';

interface InicioPageProps {
    clientes: Cliente[];
    isLoaded?: boolean;
    flow: ReactNode;
    onStart: () => void;
    operacao?: boolean;
    onOpenClientes: () => void;
    onOpenCliente: (id: string) => void;
    onContact: (cliente: Cliente) => void;
    onOpenInteressados: () => void;
    onSeeAllActivity: () => void;
    onOpenPendentes: () => void;
    onOpenRetornos: () => void;
    onOpenLigacoes: () => void;
    onStartFila: () => void;
    onStartFilaRetornos: () => void;
    onOpenAgenda: () => void;
    onOpenRelatorios: () => void;
}

export const InicioPage = ({
    clientes,
    isLoaded = true,
    flow,
    onStart,
    operacao = false,
    onOpenClientes,
    onOpenCliente,
    onContact,
    onOpenInteressados,
    onSeeAllActivity,
    onOpenPendentes,
    onOpenRetornos,
    onOpenLigacoes,
    onStartFila,
    onStartFilaRetornos,
    onOpenAgenda,
    onOpenRelatorios,
}: InicioPageProps) => {
    const [periodo, setPeriodo] = useStoredState(storageKey('dashboard-periodo'), lerPeriodoDashboard);
    const [layout, setLayout] = useStoredState(storageKey('dashboard-layout-v1'), parseDashboardLayout);
    const selecionados = useMemo(() => clientesAtivosNoPeriodo(clientes, periodo), [clientes, periodo]);
    if (!isLoaded) {
        return (
            <Page>
                <EsqueletoCartoes />
            </Page>
        );
    }

    if (operacao) {
        return (
            <Page>
                <ResumoOperacao
                    clientes={clientes}
                    onOpenAgenda={onOpenAgenda}
                    onOpenInteressados={onOpenInteressados}
                    onOpenRelatorios={onOpenRelatorios}
                />
                {flow}
                <Row>
                    <Column>
                        <MinhaPrioridade
                            clientes={clientes}
                            onContact={onContact}
                            onOpenCliente={onOpenCliente}
                            onStartFila={onStartFila}
                            onOpenAgenda={onOpenAgenda}
                        />
                    </Column>
                    <Column>
                        <CartaoFila
                            clientes={clientes}
                            onOpenPendentes={onOpenPendentes}
                            onOpenRetornos={onOpenRetornos}
                            onOpenLigacoes={onOpenLigacoes}
                            onStartFila={onStartFila}
                            onStartFilaRetornos={onStartFilaRetornos}
                            onOpenAgenda={onOpenAgenda}
                        />
                        <ProximosCompromissos
                            clientes={clientes}
                            onOpenCliente={onOpenCliente}
                            onOpenAgenda={onOpenAgenda}
                        />
                    </Column>
                </Row>
            </Page>
        );
    }

    const blocks: Record<DashboardBlock, ReactNode> = {
        indicadores: (
            <CartoesIndicadores
                hiddenKpis={layout.hiddenKpis}
                clientes={selecionados}
                key={periodo}
                periodo={periodo}
                onOpenCliente={onOpenCliente}
                onOpen={(destino) =>
                    destino === 'clientes'
                        ? onOpenClientes()
                        : destino === 'interessados'
                          ? onOpenInteressados()
                          : onOpenRelatorios()
                }
            />
        ),
        evolucao: <GraficoEvolucao clientes={selecionados} periodo={periodo} onOpenCliente={onOpenCliente} />,
        funil: <CartaoFunil clientes={selecionados} />,
        atividades: (
            <AtividadesRecentes
                clientes={selecionados}
                onOpenCliente={onOpenCliente}
                onSeeAll={onSeeAllActivity}
            />
        ),
        agenda: (
            <ProximosCompromissos
                clientes={selecionados}
                onOpenCliente={onOpenCliente}
                onOpenAgenda={onOpenAgenda}
            />
        ),
        canais: <CartaoCanais clientes={selecionados} />,
        tempo: <CartaoTempoEconomizado clientes={selecionados} />,
    };
    return (
        <Page>
            {clientes.length === 0 && <AvisoSemClientes onStart={onStart} />}
            <FiltroDashboard value={periodo} onChange={setPeriodo} total={selecionados.length} />
            <PersonalizarDashboard value={layout} onChange={setLayout} />
            <BentoGrid $personalizado>
                {layout.order
                    .filter((id) => !layout.hidden.includes(id))
                    .map((id) => (
                        <Column
                            key={id}
                            data-wide={
                                id === 'indicadores'
                                    ? 'full'
                                    : id === 'evolucao' || id === 'atividades'
                                      ? 'yes'
                                      : undefined
                            }
                        >
                            {blocks[id]}
                        </Column>
                    ))}
            </BentoGrid>
            {layout.hidden.length === layout.order.length && (
                <p>Todos os blocos estão ocultos. Use Personalizar painel para restaurá-los.</p>
            )}
        </Page>
    );
};
