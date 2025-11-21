'use client';

import React, { useState } from 'react';

const PUBLIC_VAPID_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? '';

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}

export default function Page() {
  const [status, setStatus] = useState('');

  const enableNotifications = async () => {
    try {
      setStatus('Registering service worker...');
      const reg = await navigator.serviceWorker.register('/service-worker.js', { scope: '/' });
      await navigator.serviceWorker.ready;

      setStatus('Requesting permission...');
      const perm = Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission();
      if (perm !== 'granted') {
        setStatus('Permission not granted.');
        return;
      }

      if (!PUBLIC_VAPID_KEY) {
        setStatus('Missing NEXT_PUBLIC_VAPID_PUBLIC_KEY');
        return;
      }

      setStatus('Creating push subscription...');
      const keyArray = urlBase64ToUint8Array(PUBLIC_VAPID_KEY);
      // Prefer B: pass ArrayBuffer to avoid TS complaining about ArrayBufferLike
      const applicationServerKey = keyArray.buffer as ArrayBuffer;

      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
      });

      setStatus('Saving subscription...');
      const res = await fetch('/api/save-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(sub),
      });

      if (!res.ok) {
        setStatus(`Failed to save subscription: ${await res.text()}`);
        return;
      }

      setStatus('✅ Notifications enabled! Try sending a test push.');
    } catch (e: any) {
      console.error(e);
      setStatus(`Error: ${e?.message ?? 'Unknown error'}`);
    }
  };

  return (
    <div style={{ maxWidth: 720, margin: '60px auto', textAlign: 'center' }}>
      <h1>Enable PWA Notifications</h1>
      <p>Tap the button below to enable notifications on mobile.</p>

      <button
        onClick={enableNotifications}
        style={{
          padding: '12px 18px',
          borderRadius: 8,
          border: 'none',
          background: '#111827',
          color: '#fff',
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        Enable Notifications
      </button>

      <div style={{ marginTop: 12, minHeight: 24 }}>
        <small>{status}</small>
      </div>
    </div>
  );
}
