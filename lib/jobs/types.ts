export type JobType = 'SYNC_TRACKING' | 'SEND_NOTIFICATION';

export interface JobPayload {
    SYNC_TRACKING: {
        trackings: string[];
    };
    SEND_NOTIFICATION: {
        shipment_id: string;
        template: string;
        data: any;
    };
}

export interface Job {
    id: string;
    type: JobType;
    payload: any;
    status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
    run_at: string;
    attempts: number;
}
