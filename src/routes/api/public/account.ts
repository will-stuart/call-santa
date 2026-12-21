import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { deleteCallerAccount } from "@/lib/account.server";
import { apiDelete, apiError, apiHandlers } from "@/lib/api-route";

// Deletes the signed-in person's account for good: family notes, call history, Santa's memory notes and the sign-in.
export const Route = createFileRoute("/api/public/account")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteAccount",
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ request }) => {
          const result = await deleteCallerAccount(request);
          // A Season Pass keeps billing until it is cancelled, so the account stays until then.
          if (result === "activeSubscription") throw apiError(409, "Cancel your Season Pass first.");
          return { deleted: true };
        },
      }),
    ),
  },
});
