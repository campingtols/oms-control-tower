import { createClient } from "@/lib/supabase/server"; // Use server client in jobs/cron
import { Job } from "./types";
import { syncTracking, sendNotification } from "@/lib/logic/actions";

export async function processJobs() {
    const supabase = await createClient();

    // 1. Fetch pending jobs
    const { data: jobs, error } = await supabase
        .from('jobs')
        .select('*')
        .in('status', ['PENDING', 'FAILED'])
        .lt('attempts', 3)
        .lt('run_at', new Date().toISOString())
        .limit(10);

    if (!jobs || jobs.length === 0) return { count: 0 };

    console.log("Processing " + jobs.length + " jobs...");

    for (const job of jobs) {
        await runJob(job);
    }

    return { count: jobs.length };
}

async function runJob(job: Job) {
    const supabase = await createClient();

    // Mark running
    await supabase.from('jobs').update({ status: 'RUNNING', attempts: job.attempts + 1 }).eq('id', job.id);

    try {
        // EXECUTE LOGIC HERE
        switch (job.type) {
            case 'SYNC_TRACKING':
                await syncTracking(job.payload.trackings);
                break;
            case 'SEND_NOTIFICATION':
                await sendNotification(job.payload);
                break;
            default:
                throw new Error("Unknown job type: " + job.type);
        }

        // Success
        await supabase.from('jobs').update({ status: 'COMPLETED' }).eq('id', job.id);

    } catch (err: any) {
        console.error("Job " + job.id + " failed:", err);
        await supabase.from('jobs').update({
            status: 'FAILED',
            last_error: err.message
        }).eq('id', job.id);
    }
}
