import { useReducer } from 'react';
import type { FlowStep } from '../types/contact';

interface FlowState {
    step: FlowStep;
    name: string;
    phone: string;
    email: string;
    message: string;
}

type FlowAction =
    | { type: 'SET_NAME'; name: string }
    | { type: 'START_WHATSAPP'; phone: string; message: string }
    | { type: 'CHANGE_MESSAGE'; message: string }
    | { type: 'GO_TO_EMAIL' }
    | { type: 'USE_EMAIL_ONLY' }
    | { type: 'FINISH'; email?: string }
    | { type: 'BACK' }
    | { type: 'RESET' };

const initialState: FlowState = { step: 'name', name: '', phone: '', email: '', message: '' };

export interface FlowPrefill {
    name: string;
    phone?: string;
    email?: string;
    preferredChannel?: 'WhatsApp' | 'E-mail';
}

const getPreviousStep = ({ step, phone }: FlowState): FlowStep => {
    if (step === 'email') return phone ? 'whatsapp' : 'phone';
    if (step === 'whatsapp') return 'phone';
    if (step === 'phone') return 'name';
    return step;
};

const flowReducer = (state: FlowState, action: FlowAction): FlowState => {
    switch (action.type) {
        case 'SET_NAME':
            return { ...state, name: action.name, step: 'phone' };
        case 'START_WHATSAPP':
            return { ...state, phone: action.phone, message: action.message, step: 'whatsapp' };
        case 'CHANGE_MESSAGE':
            return { ...state, message: action.message };
        case 'GO_TO_EMAIL':
            return { ...state, step: 'email' };
        case 'USE_EMAIL_ONLY':
            return { ...state, phone: '', message: '', step: 'email' };
        case 'FINISH':
            return { ...state, email: action.email ?? state.email, step: 'done' };
        case 'BACK':
            return { ...state, step: getPreviousStep(state) };
        case 'RESET':
            return initialState;
        default:
            return state;
    }
};

export const useContactFlow = (prefill?: FlowPrefill) => {
    const [state, dispatch] = useReducer(flowReducer, prefill, (data?: FlowPrefill): FlowState => {
        if (!data) return initialState;
        const phone = data.phone ?? '';
        const email = data.email ?? '';
        const prefersEmail = data.preferredChannel === 'E-mail' || !phone;
        const step: FlowStep = prefersEmail && email ? 'email' : 'phone';
        return { ...initialState, step, name: data.name, phone, email };
    });
    return { state, dispatch };
};
