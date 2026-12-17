import { isRespostaDoCliente, type Cliente, type TipoEvento } from '../types/cliente';

const DIA = 24 * 60 * 60 * 1000;

export const isInativo = ({ status }: Cliente): boolean =>
    status === 'Não deseja contato' || status === 'Lead não qualificado';

export type FiltroRapido = 'todos' | 'ativos' | 'inativos';

export const combinaRapido = (cliente: Cliente, filtro: FiltroRapido): boolean =>
    filtro === 'todos' || (filtro === 'inativos') === isInativo(cliente);

export const contarRespostas = ({ history }: Cliente): number =>
    history.reduce((total, evento) => total + (isRespostaDoCliente(evento) ? 1 : 0), 0);

const EVENTOS_DE_CONTATO: TipoEvento[] = ['whatsapp', 'email', 'ligacao', 'resposta'];

export const ultimoContato = ({ history }: Cliente): string | undefined =>
    history.reduce<string | undefined>(
        (last, { type, date }) => (EVENTOS_DE_CONTATO.includes(type) && (!last || date > last) ? date : last),
        undefined,
    );

const mesmoDia = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export const formatarUltimoContato = (iso: string, now: Date = new Date()): string => {
    const date = new Date(iso);
    const time = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const ontem = new Date(now);
    ontem.setDate(now.getDate() - 1);
    if (mesmoDia(date, now)) return `Hoje, ${time}`;
    if (mesmoDia(date, ontem)) return `Ontem, ${time}`;
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

export type Periodo = '7' | '30' | '90' | 'todos';

export const PERIODOS: Record<Periodo, string> = {
    '7': 'Últimos 7 dias',
    '30': 'Últimos 30 dias',
    '90': 'Últimos 90 dias',
    todos: 'Todo o período',
};

export const noPeriodo = (cliente: Cliente, periodo: Periodo, now: Date = new Date()): boolean =>
    periodo === 'todos' ||
    now.getTime() - new Date(ultimoContato(cliente) ?? cliente.updatedAt).getTime() <= Number(periodo) * DIA;

export const crescimento = (clientes: Cliente[], now: Date = new Date()): number | undefined => {
    const corte = now.getTime() - 30 * DIA;
    const novos = clientes.filter(({ createdAt }) => new Date(createdAt).getTime() > corte).length;
    const antes = clientes.length - novos;
    return antes > 0 ? Math.round((novos / antes) * 100) : undefined;
};

export const serieSemanal = (clientes: Cliente[], now: Date = new Date(), semanas = 10): number[] => {
    const criados = clientes.map(({ createdAt }) => new Date(createdAt).getTime());
    return Array.from({ length: semanas }, (_, index) => {
        const fim = now.getTime() - (semanas - 1 - index) * 7 * DIA;
        return criados.filter((time) => time <= fim).length;
    });
};
