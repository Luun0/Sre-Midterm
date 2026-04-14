const express = require('express');
const client = require('prom-client');
const app = express();

const register = client.register;

// Счетчик с ярлыком статуса для SLO
const requestsTotal = new client.Counter({
  name: 'iteka_search_requests_total',
  help: 'Total search requests with status labels',
  labelNames: ['status'] 
});

app.get('/search', async (req, res) => {
  // 1. Имитация задержки (Latency)
  const delay = Math.random() * 600; 
  
  setTimeout(() => {
    // 2. Имитация ошибки в 15% случаев для графика SLO
    if (Math.random() < 0.15) {
      requestsTotal.inc({ status: '500' });
      return res.status(500).json({ error: 'Internal Server Error' });
    }

    // Успешный ответ
    requestsTotal.inc({ status: '200' });
    res.json({ 
        status: "success", 
        data: ["Paracetamol", "Aspirin"], 
        server_latency: `${delay.toFixed(0)}ms` 
    });
  }, delay);
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

app.listen(3000, () => console.log('SRE Backend started on port 3000'));