const express = require('express');
const WorkerPool = require('./pool');

const app = express();
app.use(express.json());

const pool = new WorkerPool({ size: 4, queueLimit: 20, timeoutMs: 3000 });

app.get('/health', (req, res) => res.json({ ok: true }));

app.post('/process', async (req, res) => {
const items = req.body && req.body.items;
if (!Array.isArray(items)) {
return res.status(400).json({ error: 'items must be an array' });
}

const job = pool.submit(items);
res.on('close', () => {
if (!res.writableEnded) job.cancel();
});

try {
res.json(await job.promise);
} catch (e) {
if (res.destroyed || res.headersSent) return;
const status = { QUEUE_FULL: 503, SHUTTING_DOWN: 503, TIMEOUT: 504 }[e.code] || 502;
res.status(status).json({ error: e.code || 'ERROR' });
}
});

const server = app.listen(3000, () => console.log('listening on 3000'));

let shuttingDown = false;
async function shutdown(signal) {
if (shuttingDown) return;
shuttingDown = true;
console.log(`${signal} received: draining`);
server.close();
await pool.shutdown(8000);
process.exit(0);
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('uncaughtException', (e) => {
console.error(e);
process.exit(1);
});