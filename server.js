require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const plivo = require('plivo');

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use((req, res, next) => {
  res.setHeader('ngrok-skip-browser-warning', 'true');
  next();
});

const client = new plivo.Client(process.env.PLIVO_AUTH_ID, process.env.PLIVO_AUTH_TOKEN);

// ==========================================
// 1. TRIGGER OUTBOUND CALL
// Accepts GET or POST; checks query string, body, or .env fallback
// ==========================================
app.all('/make-call', async (req, res) => {
  const to = req.query.to || req.body?.to || process.env.MY_PHONE_NUMBER;

  if (!to) {
    return res.status(400).json({
      success: false,
      error: 'Target phone number is missing. Pass it via ?to=+91... or set MY_PHONE_NUMBER in .env'
    });
  }

  try {
    const response = await client.calls.create(
      process.env.PLIVO_NUMBER,
      to,
      `${process.env.BASE_URL}/otp-prompt`,
      { answerMethod: 'POST' }
    );
    res.json({ success: true, callUUID: response.requestUuid });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==========================================
// 2. OTP AUTHENTICATION LAYER
// ==========================================
app.post('/otp-prompt', (req, res) => {
  const response = new plivo.Response();
  const getDigits = response.addGetDigits({
    action: `${process.env.BASE_URL}/verify-otp`,
    method: 'POST',
    numDigits: 4,
    timeout: 7
  });
  getDigits.addSpeak('Welcome. Please enter your 4-digit PIN to authenticate.');

  response.addSpeak('We did not receive any input. Goodbye.');

  res.set('Content-Type', 'text/xml');
  res.send(response.toXML());
});

app.post('/verify-otp', (req, res) => {
  const digits = req.body.Digits;
  const response = new plivo.Response();

  if (digits === process.env.USER_OTP) {
    response.addSpeak('Authentication successful.');
    response.addRedirect(`${process.env.BASE_URL}/ivr-level-1`, { method: 'POST' });
  } else {
    const getDigits = response.addGetDigits({
      action: `${process.env.BASE_URL}/verify-otp`,
      method: 'POST',
      numDigits: 4,
      timeout: 7
    });
    getDigits.addSpeak('Incorrect PIN. Please enter your 4-digit PIN again.');
  }

  res.set('Content-Type', 'text/xml');
  res.send(response.toXML());
});

// ==========================================
// 3. IVR LEVEL 1 (LANGUAGE SELECTION)
// ==========================================
app.post('/ivr-level-1', (req, res) => {
  const response = new plivo.Response();
  const getDigits = response.addGetDigits({
    action: `${process.env.BASE_URL}/handle-language`,
    method: 'POST',
    numDigits: 1,
    timeout: 7
  });
  getDigits.addSpeak('For English, press 1. Para Espanol, oprime 2.');

  res.set('Content-Type', 'text/xml');
  res.send(response.toXML());
});

// ==========================================
// 4. IVR LEVEL 2 (ACTION MENU)
// ==========================================
app.post('/handle-language', (req, res) => {
  const languageChoice = req.body.Digits;
  const response = new plivo.Response();

  if (languageChoice === '1' || languageChoice === '2') {
    const getDigits = response.addGetDigits({
      action: `${process.env.BASE_URL}/handle-action?lang=${languageChoice}`,
      method: 'POST',
      numDigits: 1,
      timeout: 7
    });

    if (languageChoice === '1') {
      getDigits.addSpeak('Press 1 to play an audio message. Press 2 to connect to an associate.');
    } else {
      getDigits.addSpeak('Oprime 1 para escuchar un mensaje de audio. Oprime 2 para hablar con un asociado.');
    }
  } else {
    response.addSpeak('Invalid selection.');
    response.addRedirect(`${process.env.BASE_URL}/ivr-level-1`, { method: 'POST' });
  }

  res.set('Content-Type', 'text/xml');
  res.send(response.toXML());
});

app.post('/handle-action', (req, res) => {
  const actionChoice = req.body.Digits;
  const response = new plivo.Response();

  if (actionChoice === '1') {
    response.addPlay('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3');
  } else if (actionChoice === '2') {
    response.addSpeak('Connecting you to an associate. Please wait.');
    const dial = response.addDial();
    dial.addNumber(process.env.ASSOCIATE_NUMBER);
  } else {
    response.addSpeak('Invalid selection. Goodbye.');
  }

  res.set('Content-Type', 'text/xml');
  res.send(response.toXML());
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});