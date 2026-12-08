import { Phone } from 'lucide-react';
import { useAcoesClientes } from '../../../context/useAcoesClientes';
import { RESULTADOS_LIGACAO, type Cliente } from '../../../types/cliente';
import { formatDateTime, pluralize } from '../../../utils/format';
import {
    MAX_TENTATIVAS_LIGACAO,
    countTentativasSemSucesso,
    getLigacoes,
    getResultadoLigacao,
    precisaLigar,
    soRestaLigar,
} from '../../../utils/ligacoes';
import { formatNormalizedPhone } from '../../../utils/telefone';
import { Button } from '../../ui/Button';
import { Chip, Chips, Muted, Section } from '../DetalheCliente.styles';

interface SecaoLigacaoProps {
    cliente: Cliente & { phone: string };
}

const getResumo = (cliente: Cliente): string => {
    const ligacoes = getLigacoes(cliente);
    const ultima = ligacoes.at(-1);
    if (!ultima) return 'Nenhuma ligação registrada ainda.';

    const tentativas = countTentativasSemSucesso(cliente);
    const resumo = `${pluralize(ligacoes.length, 'ligação', 'ligações')} · última: ${getResultadoLigacao(ultima) ?? '—'}, ${formatDateTime(ultima.date)}`;
    if (precisaLigar(cliente) && tentativas > 0)
        return `${resumo}. Tente de novo hoje (tentativa ${tentativas + 1} de ${MAX_TENTATIVAS_LIGACAO}).`;
    if (getResultadoLigacao(ultima) === 'Atendeu') return `${resumo}. Registre a resposta abaixo.`;
    if (tentativas >= MAX_TENTATIVAS_LIGACAO)
        return `${resumo}. Já foram ${MAX_TENTATIVAS_LIGACAO} tentativas sem resposta.`;
    if (soRestaLigar(cliente) && tentativas > 0) return `${resumo}. Nova tentativa amanhã.`;
    return `${resumo}.`;
};

export const SecaoLigacao = ({ cliente }: SecaoLigacaoProps) => {
    const { registerCall } = useAcoesClientes();

    return (
        <Section aria-labelledby="call-title">
            <h3 id="call-title">Ligação</h3>
            <Muted>{getResumo(cliente)}</Muted>
            <div>
                <Button
                    as="a"
                    $variant="secondary"
                    href={`tel:+${cliente.phone}`}
                    style={{ textDecoration: 'none' }}
                >
                    <Phone size={16} aria-hidden="true" />
                    Ligar para {formatNormalizedPhone(cliente.phone)}
                </Button>
            </div>
            <Muted>Depois de ligar, como foi?</Muted>
            <Chips role="group" aria-label="Resultado da ligação">
                {RESULTADOS_LIGACAO.map((resultado) => (
                    <Chip
                        key={resultado}
                        $active={false}
                        aria-pressed={false}
                        onClick={() => registerCall(cliente.id, resultado)}
                    >
                        {resultado}
                    </Chip>
                ))}
            </Chips>
        </Section>
    );
};
