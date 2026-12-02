import { buildWorkbookBuffer } from './controlSheet';
import type { ContactRecord } from '../../types/contact';

export type WorkerResponse = { ok: true; buffer: ArrayBuffer } | { ok: false; message: string };

const reply = (response: WorkerResponse) => self.postMessage(response);

self.onmessage = async ({ data }: MessageEvent<ContactRecord[]>) => {
    try {
        reply({ ok: true, buffer: await buildWorkbookBuffer(data) });
    } catch (error) {
        reply({ ok: false, message: error instanceof Error ? error.message : String(error) });
    }
};
