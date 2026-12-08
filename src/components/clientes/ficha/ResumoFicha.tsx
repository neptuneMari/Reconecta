import { useConfiguracoes } from '../../../context/useConfiguracoes';
import type { Cliente } from '../../../types/cliente';
import { formatDateTime, formatRelativeTime, pluralize } from '../../../utils/format';
import { countRetornos, isLimiteRetornosAtingido } from '../../../utils/retornos';
import { formatNormalizedPhone } from '../../../utils/telefone';
import { Notice } from '../../ui/Notice';
import { SummaryGrid, SummaryItem } from '../DetalheCliente.styles';

interface ResumoFichaProps {
    cliente: Cliente;
    isOptedOut: boolean;
}

/** Último contato, resposta atual e os avisos (e-mail que voltou, limite de retornos). */
export const ResumoFicha = ({ cliente, isOptedOut }: ResumoFichaProps) => {
    const { notifications } = useConfiguracoes().configuracoes;
    const isFollowUpLimitReached = !isOptedOut && isLimiteRetornosAtingido(cliente, notifications);
    const lastContact = cliente.history.findLast(({ type }) => type === 'whatsapp' || type === 'email');

    return (
        <>
            <SummaryGrid aria-label="Resumo do cliente">
                <SummaryItem>
                    <span>Último contato</span>
                    <strong>{lastContact ? formatDateTime(lastContact.date) : 'Nunca contatado'}</strong>
                </SummaryItem>
                <SummaryItem>
                    <span>Resposta atual</span>
                    <strong>{cliente.response ?? 'Ainda não enviada'}</strong>
                </SummaryItem>
                <SummaryItem>
                    <span>Cadastro</span>
                    <strong>{formatRelativeTime(cliente.createdAt)}</strong>
                </SummaryItem>
                {cliente.response === 'Aguardando resposta' && lastContact && (
                    <SummaryItem>
                        <span>Aguardando há</span>
                        <strong>{formatRelativeTime(lastContact.date)}</strong>
                    </SummaryItem>
                )}
            </SummaryGrid>

            {cliente.response === 'Não recebe e-mail' && (
                <Notice $tone="warning">
                    <p>
                        <strong>O e-mail não chegou.</strong> A mensagem para {cliente.name} voltou. Se também
                        não houver WhatsApp, o caminho que resta é ligar
                        {cliente.phone ? ` para ${formatNormalizedPhone(cliente.phone)}` : ''}.
                    </p>
                </Notice>
            )}

            {isFollowUpLimitReached && (
                <Notice $tone="warning">
                    <p>
                        <strong>Limite de retornos atingido.</strong> {cliente.name} já recebeu{' '}
                        {pluralize(countRetornos(cliente), 'retorno')} sem responder e saiu da fila de
                        retorno. Só contate de novo se houver um bom motivo.
                    </p>
                </Notice>
            )}
        </>
    );
};
