import { useState } from 'react';
import { CalendarDays, Clock3 } from 'lucide-react';
import { theme } from '../../styles/theme';
import { pluralize } from '../../utils/format';
import {
    Highlights,
    Highlight,
    Grid,
    DayLabel,
    HourLabel,
    Row,
    Cell,
    Footer,
    Scale,
} from './MapaRespostas.styles';

interface MapaRespostasProps {
    mapa: number[][];
}

const DIAS = [
    { index: 1, curto: 'Seg', nome: 'Segunda' },
    { index: 2, curto: 'Ter', nome: 'Terça' },
    { index: 3, curto: 'Qua', nome: 'Quarta' },
    { index: 4, curto: 'Qui', nome: 'Quinta' },
    { index: 5, curto: 'Sex', nome: 'Sexta' },
    { index: 6, curto: 'Sáb', nome: 'Sábado' },
    { index: 0, curto: 'Dom', nome: 'Domingo' },
];

const FAIXAS = Array.from({ length: 8 }, (_, index) => 6 + index * 2);
const faixaDaHora = (hora: number) => Math.min(FAIXAS.length - 1, Math.max(0, Math.floor((hora - 6) / 2)));

const corDaQuantidade = (valor: number, maximo: number) => {
    if (valor === 0 || maximo === 0) return theme.chart.vazio;
    const passos = theme.chart.calor;
    return passos[Math.min(passos.length - 1, Math.ceil((valor / maximo) * passos.length) - 1)];
};

const faixaTexto = (inicio: number) => `${inicio}h às ${inicio + 2}h`;

export const MapaRespostas = ({ mapa }: MapaRespostasProps) => {
    const [ativo, setAtivo] = useState<{ dia: number; faixa: number } | null>(null);

    const porFaixa = DIAS.map(({ index }) => {
        const faixas = FAIXAS.map(() => 0);
        mapa[index].forEach((quantidade, hora) => {
            faixas[faixaDaHora(hora)] += quantidade;
        });
        return faixas;
    });
    const maximo = Math.max(0, ...porFaixa.flat());
    const totalPorDia = porFaixa.map((faixas) => faixas.reduce((sum, value) => sum + value, 0));
    const totalPorFaixa = FAIXAS.map((_, faixa) => porFaixa.reduce((sum, dia) => sum + dia[faixa], 0));
    const melhorDia = totalPorDia.indexOf(Math.max(...totalPorDia));
    const melhorFaixa = totalPorFaixa.indexOf(Math.max(...totalPorFaixa));
    const temRespostas = maximo > 0;

    const descricao = ativo
        ? `${DIAS[ativo.dia].nome}, ${faixaTexto(FAIXAS[ativo.faixa])}: ${pluralize(
              porFaixa[ativo.dia][ativo.faixa],
              'resposta',
              'respostas',
          )}`
        : null;

    return (
        <>
            <Highlights>
                <Highlight>
                    <CalendarDays size={20} aria-hidden="true" />
                    <span>
                        Dia com mais respostas
                        <strong>{temRespostas ? DIAS[melhorDia].nome : '—'}</strong>
                    </span>
                </Highlight>
                <Highlight>
                    <Clock3 size={20} aria-hidden="true" />
                    <span>
                        Melhor horário
                        <strong>{temRespostas ? faixaTexto(FAIXAS[melhorFaixa]) : '—'}</strong>
                    </span>
                </Highlight>
            </Highlights>

            <Grid
                $colunas={FAIXAS.length}
                role="img"
                aria-label={
                    temRespostas
                        ? `Mapa de respostas: mais respostas na ${DIAS[melhorDia].nome.toLowerCase()}, entre ${faixaTexto(FAIXAS[melhorFaixa])}.`
                        : 'Mapa de respostas: nenhuma resposta no período.'
                }
                onMouseLeave={() => setAtivo(null)}
            >
                <span />
                {FAIXAS.map((inicio) => (
                    <HourLabel key={inicio}>{inicio}h</HourLabel>
                ))}
                {DIAS.map(({ curto, nome }, dia) => (
                    <Row key={nome}>
                        <DayLabel>{curto}</DayLabel>
                        {FAIXAS.map((inicio, faixa) => (
                            <Cell
                                key={inicio}
                                $active={ativo?.dia === dia && ativo.faixa === faixa}
                                style={{ background: corDaQuantidade(porFaixa[dia][faixa], maximo) }}
                                onMouseEnter={() => setAtivo({ dia, faixa })}
                            />
                        ))}
                    </Row>
                ))}
            </Grid>

            <Footer>
                <span aria-live="polite">
                    {descricao ? <strong>{descricao}</strong> : 'Passe o mouse nos quadrinhos'}
                </span>
                <Scale aria-hidden="true">
                    Menos
                    <i style={{ background: theme.chart.vazio }} />
                    {theme.chart.calor.map((cor) => (
                        <i key={cor} style={{ background: cor }} />
                    ))}
                    Mais
                </Scale>
            </Footer>
        </>
    );
};
