export function GET() {
  return Response.json(
    { service: "dewaloker-fe", status: "ok" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
