import {
  isBaseApiError,
  isCancelledError,
  isInfrastructureError,
  isInvalidResponseError,
  normalizeApiError,
} from "../api/index.ts";
import { recordInfrastructureFailure } from "../backend-status/index.ts";
import { MutationCache, QueryCache, QueryClient } from "../libs/react-query.ts";

function handleApiError(error: unknown) {
  const apiError = normalizeApiError(error);

  if (isCancelledError(apiError)) return;

  if (isInfrastructureError(apiError)) {
    recordInfrastructureFailure();
    return;
  }

  if (isInvalidResponseError(apiError) || isBaseApiError(apiError)) {
    reportUnexpectedApiError(apiError);
  }
}

function reportUnexpectedApiError(error: unknown) {
  console.error("Unexpected API failure", error);
}

export function createQueryClient() {
  return new QueryClient({
    // Why: nothing lowers the banner after an infrastructure failure, because a later success cannot be trusted to mean the outage ended; the reload it asks for is the reset.
    queryCache: new QueryCache({ onError: handleApiError }),
    mutationCache: new MutationCache({ onError: handleApiError }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: false,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

export const queryClient = createQueryClient();
