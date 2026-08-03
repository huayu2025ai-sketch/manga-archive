const unauthorized = () => new Response("Unauthorized", { status: 401 });

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");

  if (!cronSecret || authorization !== `Bearer ${cronSecret}`) {
    return unauthorized();
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return Response.json(
      { ok: false, error: "Supabase environment variables are missing" },
      { status: 500 },
    );
  }

  const restUrl = `${supabaseUrl.replace(/\/$/, "")}/rest/v1/series?select=id&limit=1`;

  try {
    const response = await fetch(restUrl, {
      headers: {
        apikey: supabaseAnonKey,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return Response.json(
        { ok: false, error: `Supabase returned ${response.status}` },
        { status: 502 },
      );
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("Supabase keepalive failed", error);
    return Response.json({ ok: false, error: "Supabase request failed" }, { status: 502 });
  }
}
