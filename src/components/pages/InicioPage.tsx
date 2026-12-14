import type { ReactNode } from 'react';
import type { Cliente } from '../../types/cliente';
import { AtividadesRecentes } from '../inicio/AtividadesRecentes';
import { GraficoEvolucao } from '../inicio/GraficoEvolucao';
import { CartaoFunil } from '../inicio/CartaoFunil';
import { CartaoTempoEconomizado } from '../inicio/CartaoTempoEconomizado';
import { AvisoSemClientes } from '../inicio/AvisoSemClientes';
import { CartoesIndicadores } from '../inicio/CartoesIndicadores';
import { CartaoFila } from '../inicio/CartaoFila';
import { EsqueletoCartoes } from '../ui/Esqueleto';
import { Column, Page, Row } from './InicioPage.styles';

interface InicioPageProps {
    clientes: Cliente[];
    isLoaded?: boolean;
    flow: ReactNode;
    onStart: () => void;
    onOpenCliente: (id: string) => void;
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
    onOpenCliente,
    onSeeAllActivity,
    onOpenPendentes,
    onOpenRetornos,
    onOpenLigacoes,
    onStartFila,
    onStartFilaRetornos,
    onOpenAgenda,
    onOpenRelatorios,
}: InicioPageProps) => {
    if (!isLoaded) {
        return (
            <Page>
                <EsqueletoCartoes />
            </Page>
        );
    }

    if (clientes.length === 0) {
        return (
            <Page>
                <AvisoSemClientes onStart={onStart} />
                {flow}
            </Page>
        );
    }

    return (
        <Page>
            <CartoesIndicadores
                clientes={clientes}
                onOpen={(destino) => (destino === 'clientes' ? onSeeAllActivity() : onOpenRelatorios())}
            />

            <Row $sideFirstOnMobile>
                <Column>{flow}</Column>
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
                </Column>
            </Row>

            <Row>
                <Column>
                    <CartaoFunil clientes={clientes} />
                </Column>
                <Column>
                    <CartaoTempoEconomizado clientes={clientes} />
                </Column>
            </Row>

            <Row>
                <Column>
                    <GraficoEvolucao clientes={clientes} />
                </Column>
                <Column>
                    <AtividadesRecentes
                        clientes={clientes}
                        onOpenCliente={onOpenCliente}
                        onSeeAll={onSeeAllActivity}
                    />
                </Column>
            </Row>
        </Page>
    );
};
