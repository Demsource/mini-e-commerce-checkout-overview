import express from 'express';

// Kept separate from server.js so tests can use the app without opening a port.
export const app = express();

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});
