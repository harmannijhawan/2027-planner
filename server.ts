import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  authenticatePasswordUser,
  findUserByUidOrEmail,
  getOrCreateGoogleUser,
  getPlannerSnapshot,
  registerPasswordUser,
  upsertPlannerSnapshot,
  upsertPreferences,
} from './src/db/users.ts';
import { signSessionToken } from './src/lib/session.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey: process.env['GEMINI_API_KEY'],
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const app = express();
app.use(express.json({ limit: '2mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function sanitizeUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

// --- Email & Password Auth Routes ---
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, displayName } = req.body ?? {};
    if (typeof email !== 'string' || !isValidEmail(email.trim())) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    const safeName = typeof displayName === 'string' ? displayName.trim().slice(0, 60) : '';
    const result = await registerPasswordUser(email, password, safeName);
    if (result.conflict || !result.user) {
      res.status(409).json({ error: 'An account with this email already exists. Try signing in instead.' });
      return;
    }
    const token = signSessionToken({
      uid: result.user.uid,
      email: result.user.email,
      displayName: result.user.displayName,
      provider: 'password',
    });
    res.status(201).json({
      token,
      user: {
        uid: result.user.uid,
        email: result.user.email,
        displayName: result.user.displayName,
        provider: 'password',
      },
    });
  } catch (error) {
    console.error('Register route error:', error);
    res.status(500).json({ error: 'Could not create account right now. Please try again.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || !isValidEmail(email.trim())) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (typeof password !== 'string' || password.length === 0) {
      res.status(400).json({ error: 'Please enter your password.' });
      return;
    }
    const result = await authenticatePasswordUser(email, password);
    if (!result.ok || !result.user) {
      if (result.reason === 'google_only') {
        res.status(400).json({ error: 'This email uses Google sign-in. Please continue with Google.' });
        return;
      }
      res.status(401).json({ error: 'Incorrect email or password.' });
      return;
    }
    const token = signSessionToken({
      uid: result.user.uid,
      email: result.user.email,
      displayName: result.user.displayName,
      provider: 'password',
    });
    res.json({
      token,
      user: {
        uid: result.user.uid,
        email: result.user.email,
        displayName: result.user.displayName,
        provider: 'password',
      },
    });
  } catch (error) {
    console.error('Login route error:', error);
    res.status(500).json({ error: 'Could not sign in right now. Please try again.' });
  }
});

app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const authUser = req.user!;
    const dbUser =
      authUser.provider === 'google'
        ? await getOrCreateGoogleUser(authUser.uid, authUser.email, authUser.displayName)
        : await findUserByUidOrEmail(authUser.uid, authUser.email);
    if (!dbUser) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    res.json({
      user: {
        uid: dbUser.uid,
        email: dbUser.email,
        displayName: dbUser.displayName,
        provider: dbUser.authProvider,
      },
    });
  } catch (error) {
    console.error('Me route error:', error);
    res.status(500).json({ error: 'Unable to load account details.' });
  }
});

// --- Cloud SQL Planner Sync Routes ---
app.get('/api/planner', requireAuth, async (req: AuthRequest, res) => {
  try {
    const authUser = req.user!;
    const dbUser =
      authUser.provider === 'google'
        ? await getOrCreateGoogleUser(authUser.uid, authUser.email, authUser.displayName)
        : await findUserByUidOrEmail(authUser.uid, authUser.email);
    if (!dbUser) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    const snapshot = await getPlannerSnapshot(dbUser.id);
    res.json({
      snapshot: snapshot
        ? {
            data: JSON.parse(snapshot.dataJson),
            version: snapshot.version,
            updatedAt: snapshot.updatedAt,
          }
        : null,
    });
  } catch (error) {
    console.error('Get planner error:', error);
    res.status(500).json({ error: 'Failed to load synced planner data.' });
  }
});

app.put('/api/planner', requireAuth, async (req: AuthRequest, res) => {
  try {
    const authUser = req.user!;
    const { data } = req.body ?? {};
    if (!data || typeof data !== 'object') {
      res.status(400).json({ error: 'Invalid planner payload.' });
      return;
    }
    const serialized = JSON.stringify(data);
    if (serialized.length > 1_800_000) {
      res.status(413).json({ error: 'Planner data exceeds maximum sync size.' });
      return;
    }
    const dbUser =
      authUser.provider === 'google'
        ? await getOrCreateGoogleUser(authUser.uid, authUser.email, authUser.displayName)
        : await findUserByUidOrEmail(authUser.uid, authUser.email);
    if (!dbUser) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    const saved = await upsertPlannerSnapshot(dbUser.id, serialized);
    const settings = (data as Record<string, unknown>)['settings'] as Record<string, unknown> | undefined;
    if (settings) {
      await upsertPreferences(dbUser.id, {
        plannerTitle: String(settings['plannerTitle'] ?? '2027 — The Little Planner').slice(0, 80),
        themeId: String(settings['themeId'] ?? 'cream').slice(0, 32),
        fontPair: String(settings['fontPair'] ?? 'fraunces-dm').slice(0, 32),
        coverId: String(settings['coverId'] ?? 'linen').slice(0, 32),
        weekStart: settings['weekStart'] === 'sunday' ? 'sunday' : 'monday',
        animationsEnabled: Boolean(settings['animationsEnabled'] ?? true),
        decorationsEnabled: Boolean(settings['decorationsEnabled'] ?? true),
      });
    }
    res.json({
      saved: true,
      version: saved.version,
      updatedAt: saved.updatedAt,
    });
  } catch (error) {
    console.error('Put planner error:', error);
    res.status(500).json({ error: 'Failed to save synced planner data.' });
  }
});

// --- Gemini Intelligence with Google Search Grounding ---
app.post('/api/ai/search', async (req, res) => {
  try {
    const { query, monthContext } = req.body ?? {};
    if (typeof query !== 'string' || query.trim().length < 2) {
      res.status(400).json({ error: 'Please enter a planning question or topic.' });
      return;
    }
    if (!process.env['GEMINI_API_KEY']) {
      res.status(503).json({ error: 'Planning assistant is unavailable right now.' });
      return;
    }

    const safeQuery = query.trim().slice(0, 400);
    const safeMonth = typeof monthContext === 'string' ? monthContext.trim().slice(0, 40) : '';

    const prompt = safeMonth
      ? `The user is planning ${safeMonth} 2027 in their personal stationery planner. Answer warmly, concisely, and practically in clean prose and short bullet points with accurate 2027 details. Query: ${safeQuery}`
      : `The user is planning their year 2027 in their personal stationery planner. Answer warmly, concisely, and practically in clean prose and short bullet points with accurate 2027 details. Query: ${safeQuery}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      tools: [{ type: 'google_search' }],
      system_instruction:
        'You are a warm, calm, thoughtful editorial planning assistant inside a 2027 stationery journal. Provide accurate, grounded, concise suggestions using short bullet points. Never use robotic filler or markdown code fences.',
      store: false,
    });

    const seen = new Set<string>();
    const sources: Array<{ url: string; title: string }> = [];
    for (const step of interaction.steps ?? []) {
      if (step.type === 'model_output') {
        for (const block of step.content ?? []) {
          if (block.type === 'text') {
            for (const ann of block.annotations ?? []) {
              if (ann.type === 'url_citation' && ann.url) {
                const safe = sanitizeUrl(ann.url);
                if (safe && !seen.has(safe)) {
                  seen.add(safe);
                  sources.push({ url: safe, title: (ann.title || new URL(safe).hostname).slice(0, 120) });
                }
              }
            }
          }
        }
      }
    }

    res.json({
      text: interaction.output_text || 'I could not find enough detail for that question. Try asking with a specific city or month in 2027.',
      sources: sources.slice(0, 6),
    });
  } catch (error) {
    console.error('Gemini search route error:', error);
    res.status(502).json({ error: 'Unable to reach planning search right now. Please try again.' });
  }
});

// --- Gemini Goal Breakdown / Reflection Helper ---
app.post('/api/ai/assist', async (req, res) => {
  try {
    const { goal, mode, context } = req.body ?? {};
    if (typeof goal !== 'string' || goal.trim().length < 2) {
      res.status(400).json({ error: 'Please share a goal or note first.' });
      return;
    }
    if (!process.env['GEMINI_API_KEY']) {
      res.status(503).json({ error: 'Smart helper is unavailable right now.' });
      return;
    }

    const safeGoal = goal.trim().slice(0, 400);
    const safeMode = mode === 'reflect' ? 'reflect' : mode === 'plan_day' ? 'plan_day' : 'breakdown';
    const safeContext = typeof context === 'string' ? context.trim().slice(0, 400) : '';

    const instruction =
      safeMode === 'reflect'
        ? 'Give 3 gentle, thoughtful journaling reflection prompts based on the user entry. Return JSON.'
        : safeMode === 'plan_day'
          ? 'Suggest 4 calm, realistic priority tasks for a balanced day based on the user focus. Return JSON.'
          : 'Break the user goal into 4 clear, actionable small steps they can check off in 2027. Return JSON.';

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: safeContext ? `${safeGoal}\nContext: ${safeContext}` : safeGoal,
      system_instruction: instruction,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            heading: { type: 'string' },
            items: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['heading', 'items'],
        },
      },
      store: false,
    });

    const parsed = JSON.parse(interaction.output_text || '{"heading":"Ideas","items":[]}') as {
      heading: string;
      items: string[];
    };
    res.json({
      heading: String(parsed.heading || 'Ideas'),
      items: Array.isArray(parsed.items) ? parsed.items.map((x) => String(x)).slice(0, 6) : [],
    });
  } catch (error) {
    console.error('Gemini assist route error:', error);
    res.status(502).json({ error: 'Unable to generate suggestions right now.' });
  }
});

// Serve Vite in dev or dist in production
async function startServer() {
  const isProd = process.env['NODE_ENV'] === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env['PORT'] || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`2027 — The Little Planner listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
