import { createContext, useContext, useEffect, useRef, useCallback, useMemo } from 'react';
import * as signalR from '@microsoft/signalr';
import { API_URL } from '../api/client';
import { useAuth } from '../context/AuthContext';

const EVENTS = ['NewBookingRequest', 'BookingAssigned', 'BookingTaken', 'BookingChanged', 'PanditChanged'];
const RealtimeContext = createContext({ subscribe: () => () => {}, emit: () => {} });

/**
 * Login ke baad SignalR connect, logout par band.
 * Pages `useRealtimeEvent(...)` se events sunte hain. 'reconnected' ek extra event hai
 * (offline me miss hue events ki jagah lists dobara fetch karne ke liye).
 */
export function RealtimeProvider({ children }) {
  const { user } = useAuth();
  const listeners = useRef(new Map());     // event -> Set(fn)

  const emit = useCallback((event, payload) => {
    listeners.current.get(event)?.forEach((fn) => { try { fn(payload); } catch (e) { console.error(e); } });
  }, []);

  const subscribe = useCallback((event, fn) => {
    if (!listeners.current.has(event)) listeners.current.set(event, new Set());
    listeners.current.get(event).add(fn);
    return () => listeners.current.get(event)?.delete(fn);
  }, []);

  const userId = user?.id;
  useEffect(() => {
    const token = localStorage.getItem('pj_token');
    if (!userId || !token) return undefined;

    const conn = new signalR.HubConnectionBuilder()
      .withUrl(`${API_URL}/hubs/notifications`, { accessTokenFactory: () => localStorage.getItem('pj_token') || token })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.None)
      .build();

    EVENTS.forEach((ev) => conn.on(ev, (payload) => emit(ev, payload)));
    conn.onreconnected(() => emit('reconnected'));
    conn.start().catch(() => { /* backend band ho to app chalti rahe; auto-reconnect sirf start ke baad lagta hai */ });

    return () => { conn.stop().catch(() => {}); };
  }, [userId, emit]);

  const value = useMemo(() => ({ subscribe, emit }), [subscribe, emit]);
  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}

export function useRealtime() {
  return useContext(RealtimeContext);
}

/** Ek ya kai events par handler chalao. Handler badalne par dobara subscribe nahi hota. */
export function useRealtimeEvent(events, handler) {
  const { subscribe } = useRealtime();
  const ref = useRef(handler);
  ref.current = handler;
  const key = [].concat(events).join('|');
  useEffect(() => {
    const offs = key.split('|').map((ev) => subscribe(ev, (p) => ref.current(p, ev)));
    return () => offs.forEach((off) => off());
  }, [key, subscribe]);
}
