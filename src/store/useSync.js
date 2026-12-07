import { useSyncExternalStore } from "react";
import { getSyncState, subscribeSync } from "../data/sync.js";

/** 동기화 상태 구독 — { configured, status, user, lastSyncAt, error } */
export function useSync() {
  return useSyncExternalStore(
    (cb) => subscribeSync(() => cb()),
    getSyncState,
    getSyncState
  );
}
