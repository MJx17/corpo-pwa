import type { AppProps } from 'next/app';
import { useEffect } from 'react';

export default function MyApp({ Component, pageProps }: AppProps) {
  useEffect(() => {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      navigator.serviceWorker.register('/service-worker.js').then(() => {
        console.log('Service Worker registered');

        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            navigator.serviceWorker.ready.then(registration => {
              registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
              }).then(subscription => {
                console.log('Push subscription:', subscription);
                fetch('/api/save-subscription', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(subscription)
                });
              }).catch(err => console.error('Push subscription failed:', err));
            });
          } else {
            console.warn('Notification permission denied');
          }
        });
      }).catch(err => console.error('Service Worker registration failed:', err));
    }
  }, []);

  return <Component {...pageProps} />;
}