import express from 'express';
import cors from 'cors';
import apiRouter from './routes';

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS so the React app running on another port can talk to the backend
app.use(cors());

// Body parser middleware for parsing application/json
app.use(express.json());

// API routing mount point
app.use('/api', apiRouter);

// Service health check route
app.get('/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

app.listen(PORT, () => {
  console.log(`=============================================`);
  console.log(`   REMS API Server listening on port ${PORT}`);
  console.log(`   Env Sandbox: http://localhost:${PORT}`);
  console.log(`   Health status: http://localhost:${PORT}/health`);
  console.log(`=============================================`);
});
