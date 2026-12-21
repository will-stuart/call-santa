import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { getCallerFromAuthHeader } from "@/lib/server-user";

const InputSchema = z.object({
  transcript: z
    .array(z.object({ role: z.string(), text: z.string() }).passthrough())
    .max(2000)
    .catch([]),
});

type SummarizeResult = { skipped: true } | { saved: true; note: string };

// Builds a short "Santa remembers" note from a call transcript.
// The transcript is only held in memory here and never stored.
export const summarizeCall = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input ?? {}))
  .handler(async ({ data }): Promise<SummarizeResult> => {
    const { supabase, user } = await getCallerFromAuthHeader(getRequestHeader("Authorization"));

    const { data: profile } = await supabase
      .from("profiles")
      .select("santa_remembers")
      .eq("user_id", user.id)
      .maybeSingle();
    if (!profile?.santa_remembers) return { skipped: true };

    const text = data.transcript
      .filter((t) => t.role === "child" || t.role === "santa")
      .map((t) => `${t.role === "child" ? "Caller" : "Santa"}: ${t.text.slice(0, 500)}`)
      .join("\n")
      .slice(0, 12000);
    if (text.length < 40) return { skipped: true };

    const key = process.env["LOVABLE_API_KEY"];
    if (!key) throw new Error("AI is not configured");
    const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "openai/gpt-6-astra",
        reasoning: { effort: "low" },
        max_output_tokens: 400,
        instructions:
          "You help Santa remember phone calls with children. From the transcript, write ONE short note (max 2 sentences, under 300 characters) of facts worth remembering next time: who called, wishes, pets, news, achievements, worries. Only facts the caller said. No sensitive details like addresses, phone numbers or school names. If nothing worth remembering, return an empty string.",
        input: text,
        text: {
          format: {
            type: "json_schema",
            name: "memory",
            strict: true,
            schema: {
              type: "object",
              properties: { note: { type: "string" } },
              required: ["note"],
              additionalProperties: false,
            },
          },
        },
      }),
    });
    if (!res.ok) {
      console.error("AI error", res.status, await res.text());
      throw new Error("Could not summarise the call");
    }
    const out = (await res.json()) as {
      output_text?: string;
      output?: Array<{ content?: Array<{ type?: string; text?: string }> }>;
    };
    const raw =
      out.output_text ??
      out.output?.flatMap((o) => o.content ?? []).find((c) => c.type === "output_text")?.text ??
      "";
    let note = "";
    try {
      note = String((JSON.parse(raw) as { note?: unknown }).note || "")
        .trim()
        .slice(0, 300);
    } catch {
      /* ignore */
    }
    if (!note) return { skipped: true };

    const { error } = await supabase.from("santa_memories").insert({ user_id: user.id, summary: note });
    if (error) throw error;
    return { saved: true, note };
  });
