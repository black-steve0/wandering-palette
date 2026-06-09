import { createFileRoute } from "@tanstack/react-router";
import { FUNCTIONS } from "@/lib/api-functions";

// Mirrors the Python pattern: client POSTs to /api/call/<fnName> with a JSON body,
// server looks the function up and runs it.
export const Route = createFileRoute("/api/call/$fn")({
  server: {
    handlers: {
      POST: async ({ request, params }) => {
        const fn = FUNCTIONS[params.fn];
        if (!fn) {
          return new Response(JSON.stringify({ error: "Function not found" }), {
            status: 404,
            headers: { "Content-Type": "application/json" },
          });
        }
        let body: unknown = {};
        try {
          const text = await request.text();
          body = text ? JSON.parse(text) : {};
        } catch {
          body = {};
        }
        try {
          const result = await fn(body);
          return new Response(JSON.stringify(result), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        } catch (e: any) {
          console.error(`[api/call/${params.fn}]`, e);
          return new Response(
            JSON.stringify({ error: e?.message ?? "Server error" }),
            { status: 500, headers: { "Content-Type": "application/json" } },
          );
        }
      },
    },
  },
});
