const express = require('express');
const app = express();

const jwt = require('jsonwebtoken');
const { expressjwt: exjwt } = require('express-jwt');
const bodyParser = require('body-parser');
const Path = require('path');

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
  res.setHeader('Access-Control-Allow-Headers', 'Content-type,Authorization');
  next();
});

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const PORT = 3000;

const secretKey = 'my super secret key';

const jwtMw = exjwt({
  secret: secretKey,
  algorithms: ['HS256']
});

let users = [
  { id: 1, username: 'akash', password: '123' },
  { id: 2, username: 'reddy', password: '456' }
];


app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  const user = users.find(u => u.username === username && u.password === password);
  if (user) {

    let token = jwt.sign({ id: user.id, username: user.username }, secretKey, { expiresIn: '3m' });
    res.json({ success: true, err: null, token });
  } else {
    res.status(401).json({
      success: false,
      token: null,
      err: 'Username or password is incorrect'
    });
  }
});


app.get('/api/dashboard', jwtMw, (req, res) => {
  res.json({
    success: true,
    myContent: 'Secret content that only logged in people can see!!!'
  });
});


app.get('/api/prices', jwtMw, (req, res) => {
  res.json({
    success: true,
    myContent: 'This is the price $3.99'
  });
});


app.get('/api/settings', jwtMw, (req, res) => {
  res.json({
    success: true,
    myContent: 'Welcome to Settings page'
  });
});


app.get('/', (req, res) => {
  res.sendFile(Path.join(__dirname, 'index.html'));
});


app.use(function (err, req, res, next) {
  if (err.name === 'UnauthorizedError') {
    res.status(401).json({
      success: false,
      officialError: err,
      err: 'Invalid or expired token'
    });
  } else {
    next(err);
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on ${PORT}`);
});
