"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@workspace/backend/_generated/api";
import type { Id } from "@workspace/backend/_generated/dataModel";

export const INACTIVITY_TIMEOUT_MS = 10 * 60 * 1000;
const SERVER_TOUCH_THROTTLE_MS = 15 * 1000;
const ACTIVITY_KEY_PREFIX = "echo_session_last_activity_";

function getActivityStorageKey(sessionId: string): string {
  return `${ACTIVITY_KEY_PREFIX}${sessionId}`;
}

export function markSessionActivity(sessionId: string, now = Date.now()): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(getActivityStorageKey(sessionId), String(now));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearSessionActivity(sessionId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(getActivityStorageKey(sessionId));
  } catch {
    // Ignore storage errors
  }
}

function readSessionActivity(sessionId: string): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(getActivityStorageKey(sessionId));
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

interface UseInactivityTimeoutOptions {
  contactSessionId: Id<"contactSessions"> | null;
  onExpire?: () => void;
}

export function useInactivityTimeout({
  contactSessionId,
  onExpire,
}: UseInactivityTimeoutOptions) {
  const touchSession = useMutation(api.public.contactSessions.touch);
  const [isExpired, setIsExpired] = useState(false);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasExpiredRef = useRef(false);
  const lastServerTouchRef = useRef<number>(0);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const triggerExpire = useCallback(() => {
    if (hasExpiredRef.current) return;
    hasExpiredRef.current = true;
    clearTimer();
    setIsExpired(true);
    onExpireRef.current?.();
  }, [clearTimer]);

  const scheduleFromTimestamp = useCallback(
    (lastActivityAt: number) => {
      if (hasExpiredRef.current) return;
      clearTimer();

      const elapsed = Date.now() - lastActivityAt;
      const remaining = INACTIVITY_TIMEOUT_MS - elapsed;

      if (remaining <= 0) {
        triggerExpire();
        return;
      }

      timeoutRef.current = setTimeout(() => {
        // Re-check shared localStorage in case another tab updated activity
        if (contactSessionId) {
          const latest = readSessionActivity(contactSessionId);
          if (latest !== null && Date.now() - latest < INACTIVITY_TIMEOUT_MS) {
            scheduleFromTimestamp(latest);
            return;
          }
        }
        triggerExpire();
      }, remaining);
    },
    [clearTimer, contactSessionId, triggerExpire],
  );

  const recordActivity = useCallback(
    (options?: { touchServer?: boolean }) => {
      if (!contactSessionId || hasExpiredRef.current) return;

      const now = Date.now();
      markSessionActivity(contactSessionId, now);
      scheduleFromTimestamp(now);

      const shouldTouchServer = options?.touchServer ?? true;
      if (
        shouldTouchServer &&
        now - lastServerTouchRef.current >= SERVER_TOUCH_THROTTLE_MS
      ) {
        lastServerTouchRef.current = now;
        void touchSession({ contactSessionId })
          .then((result) => {
            if (!result.valid) {
              triggerExpire();
            }
          })
          .catch(() => {
            // Keep frontend timer authoritative if transient network error occurs
          });
      }
    },
    [contactSessionId, scheduleFromTimestamp, touchSession, triggerExpire],
  );

  useEffect(() => {
    clearTimer();
    hasExpiredRef.current = false;
    lastServerTouchRef.current = 0;

    if (!contactSessionId) {
      setIsExpired(false);
      return;
    }

    const existing = readSessionActivity(contactSessionId);
    const now = Date.now();

    if (existing !== null && now - existing >= INACTIVITY_TIMEOUT_MS) {
      triggerExpire();
      return;
    }

    setIsExpired(false);
    const initialTimestamp = existing ?? now;
    if (existing === null) {
      markSessionActivity(contactSessionId, initialTimestamp);
    }
    scheduleFromTimestamp(initialTimestamp);

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== getActivityStorageKey(contactSessionId)) return;

      if (event.newValue === null) {
        triggerExpire();
        return;
      }

      const updated = Number(event.newValue);
      if (Number.isFinite(updated) && !hasExpiredRef.current) {
        scheduleFromTimestamp(updated);
      }
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      clearTimer();
      window.removeEventListener("storage", handleStorage);
    };
  }, [clearTimer, contactSessionId, scheduleFromTimestamp, triggerExpire]);

  return {
    isExpired,
    recordActivity,
  };
}
