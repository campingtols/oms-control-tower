# Post-Label Fulfillment & Delivery Control Tower

A Next.js 14+ application for managing e-commerce logistics in Algeria. Integrated with Supabase, Yalidine, and WhatsApp.

## Features
- **Warehouse**: Print Queue, Scanner-Optimized Packing, Dispatch Batching.
- **Carrier**: Yalidine API Integration, Tracking Sync.
- **Exceptions**: Automated Ticket creation for failed deliveries.
- **Tech**: Next.js App Router, Supabase (Auth/DB/Realtime), Tailwind CSS.

## Setup

1. **Install Dependencies**
   \`\`\`bash
   npm install
   \`\`\`

2. **Environment Variables**
   Copy \`env.example\` to \`.env.local\` and fill in your keys:
   - \`NEXT_PUBLIC_SUPABASE_URL\` & \`ANON_KEY\`
   - \`SUPABASE_SERVICE_ROLE_KEY\`
   - \`YALIDINE_API_ID\` & \`TOKEN\`

3. **Database Setup**
   - Run the migration in \`supabase/migrations/20240501000000_initial_schema.sql\` in your Supabase SQL Editor.
   - (Optional) Run \`supabase/seed.sql\` to add dummy data.

4. **Run Development Server**
   \`\`\`bash
   npm run dev
   \`\`\`

## Architecture
- **`actions/`**: Server Actions for UI mutations (Packing, Dispatch).
- **`lib/yalidine`**: Carrier adapter.
- **`lib/jobs`**: Reliable background job runner (Cron).
- **`app/(dashboard)`**: Main protected UI.

## Deployment (Vercel)
1. Import repo to Vercel.
2. Add Environment Variables.
3. Configure **Cron Job** to hit \`/api/cron\` (Authorization: Bearer <CRON_SECRET>).
