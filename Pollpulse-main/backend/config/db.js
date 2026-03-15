const mongoose = require('mongoose');

const getMongoHint = (errorMessage, errorCode, usesSrv) => {
  const message = (errorMessage || '').toLowerCase();

  if (['ETIMEOUT', 'ENOTFOUND'].includes(errorCode) && usesSrv) {
    return 'DNS SRV lookup failed. Add your IP to Atlas Network Access and/or set MONGO_DIRECT_URI from Atlas "Drivers" page.';
  }

  if (message.includes('whitelist') || message.includes('not authorized from this ip')) {
    return 'Atlas blocked your current IP. In Atlas, open Network Access and allow your public IP.';
  }

  if (message.includes('authentication failed') || message.includes('bad auth')) {
    return 'Mongo credentials are invalid. Re-check username/password and URL-encode special password characters.';
  }

  if (message.includes('could not connect to any servers')) {
    return 'Atlas nodes are unreachable from your network. Check firewall/VPN/proxy and Atlas Network Access rules.';
  }

  return null;
};

const connectDB = async () => {
  const mongoUri = process.env.MONGO_DIRECT_URI || process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('MongoDB connection error:');
    console.error('Missing MONGO_URI (or optional MONGO_DIRECT_URI) in environment.');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      family: 4,
    });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:');
    console.error(err?.message || err);

    const hint = getMongoHint(err?.message, err?.code, mongoUri.startsWith('mongodb+srv://'));
    if (hint) {
      console.error(hint);
    }

    process.exit(1);
  }
};

module.exports = connectDB;
