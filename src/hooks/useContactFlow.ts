import { useReducer } from 'react';
import type { FlowStep } from '../types/contact';

interface FlowState {
    step: FlowStep;
    name: string;
    phone: string;
    message: string;
}

type FlowAction =
    | { type: 'SET_NAME'; name: string }
    | { type: 'START_WHATSAPP'; phone: string; message: string }
    | { type: 'CHANGE_MESSAGE'; message: string }
    | { type: 'GO_TO_EMAIL' }
    | { type: 'FINISH' }
    | { type: 'BACK' }
    | { type: 'RESET' };

const initialState: FlowState = { step: 'name', name: '', phone: '', message: '' };

export interface FlowPrefill {
    name: string;
    phone: string;
    email?: string;
    preferredChannel?: 'WhatsApp' | 'E-mail';
}

const previousStep: Record<FlowStep, FlowStep> = {
    name: 'name',
    phone: 'name',
    whatsapp: 'phone',
    email: 'whatsapp',
    done: 'done',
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
        case 'FINISH':
            return { ...state, step: 'done' };
        case 'BACK':
            return { ...state, step: previousStep[state.step] };
        case 'RESET':
            return initialState;
        default:
            return state;
    }
};

export const useContactFlow = (prefill?: FlowPrefill) => {
    const [state, dispatch] = useReducer(flowReducer, prefill, (data?: FlowPrefill): FlowState => {
        if (!data) return initialState;
        const step: FlowStep = data.preferredChannel === 'E-mail' && data.email ? 'email' : 'phone';
        return { ...initialState, step, name: data.name, phone: data.phone };
    });
    return { state, dispatch };
};
