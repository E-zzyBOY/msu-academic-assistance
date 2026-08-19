import fs from 'fs';
import path from 'path';
import admin from 'firebase-admin';
import { env } from '../config/env';
import { Notification, PushToken } from '../models';
import { NotificationType } from '../models/notification.model';

let firebaseApp: admin.app.App | null = null;
let initAttempted = false;

function getFirebaseApp(): admin.app.App | null {
  if (initAttempted) return firebaseApp;
  initAttempted = true;

  const credPath = env.firebaseServiceAccountPath && path.resolve(env.firebaseServiceAccountPath);
  if (!credPath || !fs.existsSync(credPath)) {
    console.warn('[push] No Firebase service account found — push notifications are disabled (in-app log only).');
    return null;
  }

  firebaseApp = admin.initializeApp({ credential: admin.credential.cert(credPath) });
  return firebaseApp;
}

interface NotifyInput {
  userId: number;
  type: NotificationType;
  title: string;
  body: string;
}

export async function notifyUser({ userId, type, title, body }: NotifyInput): Promise<void> {
  await Notification.create({ userId, type, title, body });

  const app = getFirebaseApp();
  if (!app) return;

  const tokens = await PushToken.findAll({ where: { userId } });
  if (!tokens.length) return;

  await Promise.allSettled(
    tokens.map((t) =>
      app.messaging().send({
        token: t.expoPushToken,
        notification: { title, body },
        data: { type },
      }),
    ),
  );
}
