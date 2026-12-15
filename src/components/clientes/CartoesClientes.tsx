import { useId, useMemo, useState } from 'react';
import { ArrowUp, CalendarDays, Mail, MessageCircle, Users, type LucideIcon } from 'lucide-react';
import type { Cliente } from '../../types/cliente';
import { crescimento, isInativo, serieSemanal } from '../../utils/indicadoresClientes';
import {
    Cartao,
    Cartoes,
    CORES_CARTAO,
    Icone,
    Linha,
    Tendencia,
    type TomCartao,
} from './CartoesClientes.styles';

const Minigrafico = ({ valores, cor }: { valores: number[]; cor: string }) => {
    const id = useId();
    const largura = 120;
    const altura = 36;
    const max = Math.max(...valores, 1);
    const min = Math.min(...valores);
    const pontos = valores.map((valor, index) => [
        (index / Math.max(valores.length - 1, 1)) * largura,
        altura - 4 - ((valor - min) / Math.max(max - min, 1)) * (altura - 8),
    ]);
    const linha = pontos
        .map(([x, y], index) => `${index ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`)
        .join(' ');

    return (
        <Linha viewBox={`0 0 ${largura} ${altura}`} preserveAspectRatio="none" aria-hidden="true">
            <defs>
                <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor={cor} stopOpacity="0.28" />
                    <stop offset="100%" stopColor={cor} stopOpacity="0" />
                </linearGradient>
            </defs>
            <path d={`${linha} L${largura},${altura} L0,${altura} Z`} fill={`url(#${id})`} />
            <path d={linha} fill="none" stroke={cor} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
        </Linha>
    );
};

export type AtalhoCartao = 'todos' | 'whatsapp' | 'email' | 'ativos';

interface CartoesClientesProps {
    clientes: Cliente[];
    ativo?: AtalhoCartao;
    onSelect: (atalho: AtalhoCartao) => void;
}

export const CartoesClientes = ({ clientes, ativo, onSelect }: CartoesClientesProps) => {
    const [now] = useState(() => new Date());
    const cartoes = useMemo(() => {
        const grupos: {
            id: AtalhoCartao;
            label: string;
            icon: LucideIcon;
            tom: TomCartao;
            lista: Cliente[];
        }[] = [
            { id: 'todos', label: 'Total de clientes', icon: Users, tom: 'vermelho', lista: clientes },
            {
                id: 'whatsapp',
                label: 'Com WhatsApp',
                icon: MessageCircle,
                tom: 'verde',
                lista: clientes.filter(({ hasWhatsApp }) => hasWhatsApp),
            },
            {
                id: 'email',
                label: 'Com e-mail',
                icon: Mail,
                tom: 'vermelho',
                lista: clientes.filter(({ email }) => Boolean(email)),
            },
            {
                id: 'ativos',
                label: 'Ativos',
                icon: CalendarDays,
                tom: 'cinza',
                lista: clientes.filter((cliente) => !isInativo(cliente)),
            },
        ];
        return grupos.map(({ lista, ...grupo }) => ({
            ...grupo,
            total: lista.length,
            tendencia: crescimento(lista, now),
            serie: serieSemanal(lista, now),
        }));
    }, [clientes, now]);

    return (
        <Cartoes>
            {cartoes.map(({ id, label, icon: Icon, tom, total, tendencia, serie }) => (
                <Cartao
                    key={id}
                    type="button"
                    aria-pressed={ativo === id}
                    $active={ativo === id}
                    onClick={() => onSelect(id)}
                    title={`Mostrar ${label.toLowerCase()}`}
                >
                    <Icone $tone={tom} aria-hidden="true">
                        <Icon size={26} strokeWidth={2.2} fill={tom === 'verde' ? 'currentColor' : 'none'} />
                    </Icone>
                    <span>
                        <small>{label}</small>
                        <strong>{total.toLocaleString('pt-BR')}</strong>
                    </span>
                    {tendencia !== undefined && (
                        <Tendencia title="Crescimento nos últimos 30 dias">
                            <ArrowUp size={12} strokeWidth={2.6} aria-hidden="true" />+{tendencia}%
                        </Tendencia>
                    )}
                    <Minigrafico valores={serie} cor={CORES_CARTAO[tom].linha} />
                </Cartao>
            ))}
        </Cartoes>
    );
};
