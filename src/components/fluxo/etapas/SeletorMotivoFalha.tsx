import { MOTIVOS_FALHA, type MotivoFalha } from '../../../config';
import { Fieldset, Legend, Option } from './SeletorMotivoFalha.styles';

interface SeletorMotivoFalhaProps {
    value: MotivoFalha;
    onChange: (reason: MotivoFalha) => void;
}

export const SeletorMotivoFalha = ({ value, onChange }: SeletorMotivoFalhaProps) => (
    <Fieldset>
        <Legend>Por que não foi possível enviar?</Legend>
        {MOTIVOS_FALHA.map((reason) => (
            <Option key={reason}>
                <input
                    type="radio"
                    name="failure-reason"
                    value={reason}
                    checked={value === reason}
                    onChange={() => onChange(reason)}
                />
                {reason}
            </Option>
        ))}
    </Fieldset>
);
