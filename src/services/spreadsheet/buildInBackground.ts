import ControlSheetWorker from './controlSheet.worker?worker&inline';
import type { WorkerResponse } from './controlSheet.worker';
import { buildWorkbookBuffer } from './controlSheet';
import type { ContactRecord } from '../../types/contact';

const supportsWorkers = (): boolean => typeof Worker !== 'undefined';

export const buildWorkbookInBackground = (records: ContactRecord[]): Promise<ArrayBuffer> => {
    if (!supportsWorkers()) return buildWorkbookBuffer(records);

    return new Promise((resolve, reject) => {
        const worker = new ControlSheetWorker();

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
