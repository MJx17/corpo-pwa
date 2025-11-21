import type { NextApiRequest, NextApiResponse } from 'next';

let subscriptions: any[] = []; // In-memory for demo; use DB in production

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    const subscription = req.body;
    subscriptions.push(subscription);
    console.log('Subscription saved:', subscription);
    res.status(200).json({ message: 'Subscription saved' });
  } else {
    res.status(405).json({ message: 'Method not allowed' });
  }
}

// Export subscriptions for other routes
export { subscriptions };