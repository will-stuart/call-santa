import { callerHeaders, functionsUrl } from "@/lib/santa-call.server";

// Deletes the caller's account and everything stored for it, through the same deletion the website uses.
export async function deleteCallerAccount(request: Request): Promise<"deleted" | "activeSubscription"> {
  const res = await fetch(functionsUrl("delete-account"), { method: "POST", headers: callerHeaders(request) });
  if (res.ok) return "deleted";
  const body = (await res.json().catch(() => null)) as { error?: string } | null;
  if (res.status === 400 && body?.error === "active_subscription") return "activeSubscription";
  console.error(`delete-account failed [${res.status}]: ${body?.error ?? "no details"}`);
  throw new Error("Account deletion failed");
}
