import type { NextApiRequest, NextApiResponse } from 'next';
import webPush from 'web-push';
import { subscriptions } from './save-subscription';

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY!;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY!;

webPush.setVapidDetails('mailto:you@example.com', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    const { title, body } = req.body;
    const payload = JSON.stringify({ title, body });

    try {
      await Promise.all(subscriptions.map(sub => webPush.sendNotification(sub, payload)));
      res.status(200).json({ message: 'Notifications sent' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Error sending notifications' });
    }
  } else {
    res.status(405).json({ message: 'Method not allowed' });
  }
}