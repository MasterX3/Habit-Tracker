import cors from 'cors';
import express from 'express';
import habitsRouter from './routes/habits.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/habits', habitsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
