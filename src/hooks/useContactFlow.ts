import { useReducer } from 'react';
import type { ContactMode, ContactRecord, FlowStep } from '../types/contact';

export interface FlowState {
    step: FlowStep;
    name: string;
    mode: ContactMode;
    phone: string;
    email: string;
    message: string;
}

export interface ContactChoice {
    mode: ContactMode;
    phone: string;
    email: string;
}

type FlowAction =
    | { type: 'SET_NAME'; name: string }
    | ({ type: 'START_WHATSAPP'; message: string } & ContactChoice)
    | ({ type: 'START_EMAIL' } & ContactChoice)
    | { type: 'CHANGE_MESSAGE'; message: string }
    | { type: 'NO_WHATSAPP' }
    | { type: 'USE_EMAIL' }
    | { type: 'BACK' }
    | { type: 'RESET' };

type ActionOf<T extends FlowAction['type']> = Extract<FlowAction, { type: T }>;
type Handlers = { [T in FlowAction['type']]: (state: FlowState, action: ActionOf<T>) => FlowState };

export interface FlowPrefill {
    name: string;
    phone?: string;
    email?: string;
    preferredChannel?: 'WhatsApp' | 'E-mail';
}

export const prefillFromRecord = ({ name, phone, email, preferredChannel }: ContactRecord): FlowPrefill => ({
    name,
    phone,
    email,
    preferredChannel: preferredChannel === 'Nenhum' ? undefined : preferredChannel,
});

const initialState: FlowState = { step: 'name', name: '', mode: 'phone', phone: '', email: '', message: '' };

const getPreviousStep = ({ step, phone }: FlowState): FlowStep => {
    const previous: Record<FlowStep, FlowStep> = {
        name: 'name',
        contact: 'name',
        whatsapp: 'contact',
        'no-whatsapp': 'whatsapp',
        email: phone ? 'no-whatsapp' : 'contact',
    };
    return previous[step];
};

const withContact = (state: FlowState, { mode, phone, email }: ContactChoice): FlowState => ({
    ...state,
    mode,
    phone,
    email,
});

const handlers: Handlers = {
    SET_NAME: (state, { name }) => ({ ...state, name, step: 'contact' }),
    START_WHATSAPP: (state, action) => ({
        ...withContact(state, action),
        message: action.message,
        step: 'whatsapp',
    }),
    START_EMAIL: (state, action) => ({ ...withContact(state, action), step: 'email' }),
    CHANGE_MESSAGE: (state, { message }) => ({ ...state, message }),
    NO_WHATSAPP: (state) => ({ ...state, step: 'no-whatsapp' }),
    USE_EMAIL: (state) => ({ ...state, step: 'email' }),
    BACK: (state) => ({ ...state, step: getPreviousStep(state) }),
    RESET: () => initialState,
};

const flowReducer = (state: FlowState, action: FlowAction): FlowState =>
    (handlers[action.type] as (state: FlowState, action: FlowAction) => FlowState)(state, action);

const getPrefillMode = ({ phone, email, preferredChannel }: FlowPrefill): ContactMode => {
    if (preferredChannel === 'E-mail' && email) return 'email';
    if (phone && email) return 'both';
    return phone || !email ? 'phone' : 'email';
};

const fromPrefill = (prefill?: FlowPrefill): FlowState => {
    if (!prefill) return initialState;

    const { name, phone = '', email = '' } = prefill;
    return { ...initialState, step: 'contact', name, phone, email, mode: getPrefillMode(prefill) };
};

export const useContactFlow = (prefill?: FlowPrefill) => {
    const [state, dispatch] = useReducer(flowReducer, prefill, fromPrefill);
    return { state, dispatch };
};
