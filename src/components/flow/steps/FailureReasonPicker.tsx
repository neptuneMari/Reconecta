import { FAILURE_REASONS, type FailureReason } from '../../../config';
import { Fieldset, Legend, Option } from './FailureReasonPicker.styles';

interface FailureReasonPickerProps {
    value: FailureReason;
    onChange: (reason: FailureReason) => void;
}

export const FailureReasonPicker = ({ value, onChange }: FailureReasonPickerProps) => (
    <Fieldset>
        <Legend>Por que não foi possível enviar?</Legend>
        {FAILURE_REASONS.map((reason) => (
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
