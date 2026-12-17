import { Router, Request, Response } from 'express';
import { authStore, AuthError } from '../db/authStore.js';

const router = Router();

function extractBearerToken(req: Request): string {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return '';
}

router.post('/signup', (req: Request, res: Response) => {
  try {
    const { name, email, password, role, team } = req.body || {};
    const result = authStore.signup({ name, email, password, role, team });
    res.status(201).json(result);
  } catch (err: any) {
    if (err instanceof AuthError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res.status(500).json({ error: 'Unable to create account right now.' });
  }
});

router.post('/login', (req: Request, res: Response) => {
  try {
    const { email, password } = req.body || {};
    const result = authStore.login({ email, password });
    res.json(result);
  } catch (err: any) {
    if (err instanceof AuthError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

router.get('/me', (req: Request, res: Response) => {
  const token = extractBearerToken(req);
  const user = authStore.verifyToken(token);
  if (!user) {
    return res.status(401).json({ error: 'Session expired or invalid. Please sign in.' });
  }
  res.json({ user });
});

router.patch('/profile', (req: Request, res: Response) => {
  const token = extractBearerToken(req);
  const sessionUser = authStore.verifyToken(token);
  if (!sessionUser) {
    return res.status(401).json({ error: 'Session expired or invalid. Please sign in.' });
  }

  try {
    const { name, role, team } = req.body || {};
    const user = authStore.updateProfile(sessionUser.email, { name, role, team });
    res.json({ user });
  } catch (err: any) {
    if (err instanceof AuthError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

export default router;
