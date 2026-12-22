import { z } from "zod/v4";

// Where the family stands with text messages to Santa.
export const MessageStatus = z.object({
  plan: z.enum(["free", "seasonPass"]),
  unlimited: z.boolean(),
  messagesUsed: z.number(),
  messagesLimit: z.number(),
  canSend: z.boolean(),
  manageUrl: z.string(),
});

// One line of the conversation, as the phone keeps it.
export const ChatLine = z.object({
  from: z.enum(["me", "santa"]),
  text: z.string().trim().min(1).max(500),
});
