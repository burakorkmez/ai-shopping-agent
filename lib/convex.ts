import { useConvexAuth, useQuery, type OptionalRestArgsOrSkip } from "convex/react";
import type { FunctionArgs, FunctionReference } from "convex/server";
import { ConvexError } from "convex/values";

/** useQuery that waits until Clerk's token reaches Convex, so signed-in pages never render a signed-out result. */
export function useAuthedQuery<Q extends FunctionReference<"query">>(query: Q, args: FunctionArgs<Q> | "skip") {
  const { isAuthenticated } = useConvexAuth();
  return useQuery(query, ...([isAuthenticated ? args : "skip"] as OptionalRestArgsOrSkip<Q>));
}

/** The message to show for a failed mutation or action. Our own errors are ConvexErrors with a string. */
export function errorMessage(error: unknown) {
  return error instanceof ConvexError && typeof error.data === "string" ? error.data : "Something went wrong. Please try again.";
}
