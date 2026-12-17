import type { WorkerResponse } from './planilhaControle.worker';
import { buildWorkbookBuffer } from './planilhaControle';
import type { Cliente } from '../../types/cliente';

const supportsWorkers = (): boolean => typeof Worker !== 'undefined';

const createWorker = async (): Promise<Worker> => {
    const { default: ControlSheetWorker } =
        import.meta.env.MODE === 'offline'
            ? await import('./planilhaControle.worker?worker&inline')
            : await import('./planilhaControle.worker?worker');
    return new ControlSheetWorker();
};

export const buildWorkbookInBackground = async (clientes: Cliente[]): Promise<ArrayBuffer> => {
    if (!supportsWorkers()) return buildWorkbookBuffer(clientes);

    const worker = await createWorker();

    return new Promise((resolve, reject) => {
        worker.onmessage = ({ data }: MessageEvent<WorkerResponse>) => {
            if (data.ok) resolve(data.buffer);
            else reject(new Error(data.message));
            worker.terminate();
        };

        worker.onerror = (event) => {
            reject(new Error(event.message || 'Não foi possível gerar a planilha.'));
            worker.terminate();
        };

        worker.onmessageerror = () => {
            worker.terminate();
            reject(new Error('Não foi possível receber a planilha gerada.'));
        };
        try {
            worker.postMessage(clientes);
        } catch (error) {
            worker.terminate();
            reject(error);
        }
    });
};
