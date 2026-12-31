export type ServerClockAnchor = {
  serverMsAtAnchor: number;
  monotonicMsAtAnchor: number;
  wallMsAtAnchor: number;
  roundTripMs: number;
};

/** Wall time running this far ahead of monotonic time means the device was asleep. */
const SLEEP_JUMP_MS = 2_000;

/**
 * Ties the server's time to the device's monotonic clock.
 * Returns null when the sample cannot be trusted.
 */
export function createServerClockAnchor(
  serverNowIso: string,
  requestStartedMonotonicMs: number,
  responseReceivedMonotonicMs: number,
  wallNowMs: number = Date.now(),
): ServerClockAnchor | null {
  const serverMs = Date.parse(serverNowIso);
  if (
    !Number.isFinite(serverMs) ||
    !Number.isFinite(requestStartedMonotonicMs) ||
    !Number.isFinite(responseReceivedMonotonicMs)
  ) {
    return null;
  }

  const roundTripMs = Math.max(0, responseReceivedMonotonicMs - requestStartedMonotonicMs);
  return {
    // The server stamps the time just before replying, so half the round trip
    // is the best estimate of how old that stamp is when it arrives.
    serverMsAtAnchor: serverMs + roundTripMs / 2,
    monotonicMsAtAnchor: responseReceivedMonotonicMs,
    wallMsAtAnchor: wallNowMs,
    roundTripMs,
  };
}

/** Estimates the server's current time from an anchor. */
export function serverNowFromAnchor(
  anchor: ServerClockAnchor,
  monotonicNowMs: number = performance.now(),
  wallNowMs: number = Date.now(),
): number {
  const monotonicDelta = Math.max(0, monotonicNowMs - anchor.monotonicMsAtAnchor);
  const wallDelta = Math.max(0, wallNowMs - anchor.wallMsAtAnchor);
  // On iOS Safari performance.now() pauses while the phone sleeps, but wall
  // time keeps going. Trust wall time only when the gap is too big to be noise.
  const elapsed = wallDelta - monotonicDelta > SLEEP_JUMP_MS ? wallDelta : monotonicDelta;
  return anchor.serverMsAtAnchor + elapsed;
}
