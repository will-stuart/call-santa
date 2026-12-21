import { z } from "zod/v4";

export const CallStatus = z.object({
  plan: z.enum(["free", "seasonPass"]),
  unlimited: z.boolean(),
  callsUsed: z.number(),
  callsLimit: z.number(),
  minutesUsed: z.number(),
  minutesLimit: z.number(),
  canCall: z.boolean(),
  blockedBy: z.enum(["calls", "minutes"]).nullable(),
  familyNotes: z.number(),
  manageUrl: z.string(),
});
