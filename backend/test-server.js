const express = require('express');
const app = express();

app.get('/test', (req, res) => {
  res.json({ message: 'Backend is working on port 9999!' });
});

app.listen(9999, () => {
  console.log('🚀 Test server running on port 9999');
});
