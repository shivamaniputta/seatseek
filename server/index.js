require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 5000;

// Render keep-alive health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "SeatSeek backend running"
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
