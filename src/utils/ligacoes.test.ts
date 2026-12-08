import { describe, expect, it } from 'vitest';
import { makeCliente } from '../test/factories';
import { isRespostaDoCliente, type ResultadoLigacao } from '../types/cliente';
import { countTentativasSemSucesso, descreverLigacao, precisaLigar } from './ligacoes';

const NOW = new Date('2026-12-08T15:00:00');

const ligacao = (resultado: ResultadoLigacao, date: string) => ({
    id: `${resultado}-${date}`,
    date,
    type: 'ligacao' as const,
    description: descreverLigacao(resultado),
});

const emailVoltou = (calls: ReturnType<typeof ligacao>[] = []) =>
    makeCliente({
        phone: '5511980110866',
        status: 'E-mail enviado',
        response: 'Não recebe e-mail',
        history: calls,
    });

describe('precisaLigar', () => {
    it('entra na lista quando o e-mail voltou e ainda não houve ligação', () => {
        expect(precisaLigar(emailVoltou(), NOW)).toBe(true);
    });

    it('entra na lista quando não tem WhatsApp nem e-mail', () => {
        const cliente = makeCliente({
            phone: '5511980110866',
            status: 'Sem contato',
            failureReason: 'Número sem WhatsApp e cliente sem e-mail',
            response: undefined,
            history: [],
        });
        expect(precisaLigar(cliente, NOW)).toBe(true);
    });

    it('não entra sem telefone, com número inválido ou quando pediu para sair', () => {
        expect(precisaLigar({ ...emailVoltou(), phone: undefined }, NOW)).toBe(false);
        expect(precisaLigar({ ...emailVoltou(), status: 'Não deseja contato' }, NOW)).toBe(false);
        const invalido = makeCliente({
            phone: '5511980110866',
            status: 'Sem contato',
            failureReason: 'Número inválido ou de outra pessoa',
            response: undefined,
            history: [],
        });
        expect(precisaLigar(invalido, NOW)).toBe(false);
    });

    it('quem não atendeu hoje volta só amanhã', () => {
        expect(precisaLigar(emailVoltou([ligacao('Não atendeu', '2026-12-08T10:00:00')]), NOW)).toBe(false);
        expect(precisaLigar(emailVoltou([ligacao('Caixa postal', '2026-12-07T10:00:00')]), NOW)).toBe(true);
    });

    it('sai da lista depois de atender, de número errado ou de 3 tentativas', () => {
        expect(precisaLigar(emailVoltou([ligacao('Atendeu', '2026-12-05T10:00:00')]), NOW)).toBe(false);
        expect(precisaLigar(emailVoltou([ligacao('Número errado', '2026-12-05T10:00:00')]), NOW)).toBe(false);

        const tres = emailVoltou([
            ligacao('Não atendeu', '2026-12-04T10:00:00'),
            ligacao('Caixa postal', '2026-12-05T10:00:00'),
            ligacao('Não atendeu', '2026-12-06T10:00:00'),
        ]);
        expect(countTentativasSemSucesso(tres)).toBe(3);
        expect(precisaLigar(tres, NOW)).toBe(false);
    });
});

describe('isRespostaDoCliente', () => {
    it('não conta e-mail que voltou como resposta do cliente', () => {
        expect(
            isRespostaDoCliente({ type: 'resposta', description: 'Resposta registrada: Interessado' }),
        ).toBe(true);
        expect(
            isRespostaDoCliente({ type: 'resposta', description: 'Resposta registrada: Não recebe e-mail' }),
        ).toBe(false);
    });
});
