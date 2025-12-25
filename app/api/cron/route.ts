import { processJobs } from "@/lib/jobs/runner";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
    // Verify secret
    const authHeader = req.headers.get("authorization");
    if (authHeader !== 'Bearer ' + process.env.CRON_SECRET) {
        // return new NextResponse('Unauthorized', { status: 401 });
        // For dev/demo, maybe less strict or checking query param
    }

    try {
        const result = await processJobs();
        return NextResponse.json({ success: true, processed: result.count });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
