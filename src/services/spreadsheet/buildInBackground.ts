import type { WorkerResponse } from './controlSheet.worker';
import { buildWorkbookBuffer } from './controlSheet';
import type { ContactRecord } from '../../types/contact';

const supportsWorkers = (): boolean => typeof Worker !== 'undefined';

// No arquivo único (offline) o worker precisa ir dentro do HTML; no site, ele é um arquivo à parte
// e só é baixado quando a planilha é gerada.
const createWorker = async (): Promise<Worker> => {
    const { default: ControlSheetWorker } =
        import.meta.env.MODE === 'offline'
            ? await import('./controlSheet.worker?worker&inline')
            : await import('./controlSheet.worker?worker');
    return new ControlSheetWorker();
};

export const buildWorkbookInBackground = async (records: ContactRecord[]): Promise<ArrayBuffer> => {
    if (!supportsWorkers()) return buildWorkbookBuffer(records);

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

        worker.postMessage(records);
    });
};
