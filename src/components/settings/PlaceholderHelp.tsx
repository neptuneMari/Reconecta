import { TEMPLATE_PLACEHOLDERS } from '../../utils/template';
import { Placeholders } from './formStyles';

export const PlaceholderHelp = () => (
    <Placeholders aria-label="Marcadores disponíveis">
        {TEMPLATE_PLACEHOLDERS.map(({ key, description }) => (
            <li key={key}>
                <code>{key}</code> {description}
            </li>
        ))}
    </Placeholders>
);
