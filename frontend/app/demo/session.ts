"use client";

import { useCallback, useEffect, useState } from "react";

// A demo "session" is only a flag in this browser's localStorage. Nothing is verified or sent anywhere.
export const sessionKey = "mtgl-demo-signed-in";

export function useDemoSession() {
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    const read = () => setSignedIn(window.localStorage.getItem(sessionKey) === "1");
    read(); setReady(true);
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);
  const signIn = useCallback(() => { window.localStorage.setItem(sessionKey, "1"); setSignedIn(true); }, []);
  const signOut = useCallback(() => { window.localStorage.removeItem(sessionKey); setSignedIn(false); }, []);
  const getToken = useCallback(async () => (signedIn ? "demo" : null), [signedIn]);
  return { ready, signedIn, signIn, signOut, getToken };
}
