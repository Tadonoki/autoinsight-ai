import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getDashboardHistory } from "@/lib/supabase/db";

async function getUserFromSession(): Promise<string | undefined> {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            try {
              cookieStore.set(name, value, options);
            } catch {
              // ignore
            }
          });
        },
      },
    }
  );

  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.user?.id;
}

export async function GET() {
  try {
    const userId = await getUserFromSession();
    const dashboards = await getDashboardHistory(userId);

    const historyItems = dashboards.map((d) => ({
      id: d.id,
      fileName: d.file_name,
      rowCount: d.row_count,
      columnCount: d.column_count,
      datasetType: d.dataset_type,
      status: d.status,
      createdAt: d.created_at,
      dashboardTitle: d.title,
    }));

    return NextResponse.json({
      success: true,
      items: historyItems,
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}