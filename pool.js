const { spawn } = require('node:child_process');
const readline = require('node:readline');

function makeError(code, message) {
return Object.assign(new Error(message || code), { code });
}

class WorkerPool {
constructor({ size = 4, queueLimit = 20, timeoutMs = 3000, script = 'worker.py' } = {}) {
this.size = size;
this.queueLimit = queueLimit;
this.timeoutMs = timeoutMs;
this.script = script;
this.queue = [];
this.nextId = 1;
this.closing = false;
this.workers = [];
for (let i = 0; i < size; i++) this.workers.push(this._spawn());
}

_spawn() {
const proc = spawn('python3', [this.script], { stdio: ['pipe', 'pipe', 'inherit'] });
const worker = { proc, job: null, timer: null, dead: false };
readline
.createInterface({ input: proc.stdout })
.on('line', (line) => this._onLine(worker, line));
proc.stdin.on('error', () => {});
proc.on('error', (e) => console.error('worker error:', e.message));
proc.on('close', () => this._onExit(worker));
return worker;
}

submit(items) {
const job = { id: this.nextId++, items, worker: null };
job.promise = new Promise((resolve, reject) => {
job.resolve = resolve;
job.reject = reject;
});
job.cancel = () => this._cancel(job);

if (this.closing) {
  job.reject(makeError('SHUTTING_DOWN'));
} else if (this.queue.length >= this.queueLimit) {
  job.reject(makeError('QUEUE_FULL'));
} else {
  this.queue.push(job);
  this._dispatch();
}
return job;
}

_dispatch() {
for (const worker of this.workers) {
if (worker.job || worker.dead) continue;
const job = this.queue.shift();
if (!job) return;
worker.job = job;
job.worker = worker;
worker.timer = setTimeout(() => this._kill(worker, 'TIMEOUT'), this.timeoutMs);
worker.proc.stdin.write(JSON.stringify({ id: job.id, items: job.items }) + '\n');
}
}

_onLine(worker, line) {
const job = worker.job;
if (!job) return;
clearTimeout(worker.timer);
worker.job = null;
try {
const msg = JSON.parse(line);
if (msg.id !== job.id) throw new Error('mismatched id');
if (msg.ok) job.resolve(msg.result);
else job.reject(makeError('WORKER_ERROR', msg.error));
} catch (e) {
job.reject(makeError('BAD_OUTPUT', e.message));
}
this._dispatch();
}

_kill(worker, code) {
clearTimeout(worker.timer);
if (worker.job) {
worker.job.reject(makeError(code));
worker.job = null;
}
worker.dead = true;
worker.proc.kill('SIGTERM');
const force = setTimeout(() => worker.proc.kill('SIGKILL'), 2000);
worker.proc.once('close', () => clearTimeout(force));
}

_onExit(worker) {
clearTimeout(worker.timer);
if (worker.job) {
worker.job.reject(makeError('WORKER_DIED'));
worker.job = null;
}
worker.dead = true;
if (this.closing) return;
setTimeout(() => {
if (this.closing) return;
const i = this.workers.indexOf(worker);
if (i !== -1) this.workers[i] = this._spawn();
this._dispatch();
}, 100);
}

_cancel(job) {
if (job.worker && job.worker.job === job) {
this._kill(job.worker, 'CANCELLED');
} else {
const i = this.queue.indexOf(job);
if (i !== -1) this.queue.splice(i, 1);
job.reject(makeError('CANCELLED'));
}
}

async shutdown(deadlineMs) {
this.closing = true;
const end = Date.now() + deadlineMs;
while (Date.now() < end && (this.queue.length > 0 || this.workers.some((w) => w.job))) {
await new Promise((r) => setTimeout(r, 100));
}
for (const w of this.workers) w.proc.kill('SIGKILL');
}
}

module.exports = WorkerPool;