const express = require('express');
const router = express.Router();

// Mock Credentials
const MOCK_CREDENTIALS = {
  tc001: { password: 'pass', role: 'tc', name: 'TC Officer 1' },
  rpf001: { password: 'pass', role: 'rpf', name: 'RPF Commander 1' }
};

router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const user = MOCK_CREDENTIALS[username];

  if (user && user.password === password) {
    return res.status(200).json({
      success: true,
      user: {
        id: username,
        role: user.role,
        name: user.name
      }
    });
  }

  return res.status(401).json({ success: false, error: 'Invalid credentials. Access denied.' });
});

module.exports = router;
