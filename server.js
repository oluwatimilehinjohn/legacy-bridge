const express = require('express')
const { spawn } = require('node:child_process')

const app = express()
app.use(express.json())

app.get('/health', (req, res) => res.json({ ok: true }))

app.post('/process', (req, res) => {
  const worker = spawn('python3', ['process.py'])
  let output = ''

  worker.stdout.on('data', chunk => {
    output += chunk
  })
  worker.stderr.on('data', chunk => console.log(chunk.toString()))
  worker.on('close', () => {
    res.json(JSON.parse(output))
  })

  worker.stdin.end(JSON.stringify(req.body))
})

process.on('uncaughtException', error => console.log(error))

app.listen(3000, () => console.log('listening on 3000'))
