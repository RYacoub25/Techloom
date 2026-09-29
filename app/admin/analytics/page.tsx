import {
    createClient,
} from "@/lib/supabase/server";

import AnalyticsDashboard
    from "./analytics-dashboard";


export const instant = false;


export default async function AnalyticsPage() {
    const supabase =
        await createClient();


    const [
        overviewResponse,
        lessonsResponse,
    ] = await Promise.all([

        supabase.rpc(
            "get_admin_analytics_overview"
        ),

        supabase
            .from("lessons")
            .select(`
        id,
        title,
        description,
        lesson_number,
        unit_number,
        unit_title
      `)
            .eq(
                "is_published",
                true
            )
            .order(
                "unit_number",
                {
                    ascending: true,
                }
            )
            .order(
                "lesson_number",
                {
                    ascending: true,
                }
            ),

    ]);


    if (
        overviewResponse.error
    ) {
        console.error(
            "Analytics overview error:",
            overviewResponse.error
        );
    }


    if (
        lessonsResponse.error
    ) {
        console.error(
            "Analytics lessons error:",
            lessonsResponse.error
        );
    }


    return (
        <AnalyticsDashboard
            initialOverview={
                overviewResponse.data ??
                null
            }
            lessons={
                lessonsResponse.data ??
                []
            }
        />
    );
}