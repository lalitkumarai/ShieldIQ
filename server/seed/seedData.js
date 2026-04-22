require('dotenv').config({ path: '../../.env.example' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Alert = require('../models/Alert');
const connectDB = require('../config/db');

// Helper data
const merchants = [
  'Amazon', 'Walmart', 'Target', 'Best Buy', 'Apple Store', 'Netflix',
  'Spotify', 'Uber', 'Lyft', 'DoorDash', 'Starbucks', 'McDonalds',
  'Shell Gas', 'Costco', 'Home Depot', 'Nike', 'Adidas', 'Steam',
  'PlayStation Store', 'Google Play', 'Etsy', 'eBay', 'Shopify Store',
  'Crypto Exchange', 'Wire Transfer Corp', 'Foreign ATM',
];

const categories = [
  'retail', 'food', 'entertainment', 'transportation', 'electronics',
  'clothing', 'gas', 'subscription', 'gaming', 'crypto', 'transfer',
];

const locations = [
  { city: 'New York', country: 'US', lat: 40.7128, lng: -74.0060 },
  { city: 'Los Angeles', country: 'US', lat: 34.0522, lng: -118.2437 },
  { city: 'Chicago', country: 'US', lat: 41.8781, lng: -87.6298 },
  { city: 'Houston', country: 'US', lat: 29.7604, lng: -95.3698 },
  { city: 'Miami', country: 'US', lat: 25.7617, lng: -80.1918 },
  { city: 'London', country: 'UK', lat: 51.5074, lng: -0.1278 },
  { city: 'Tokyo', country: 'JP', lat: 35.6762, lng: 139.6503 },
  { city: 'Lagos', country: 'NG', lat: 6.5244, lng: 3.3792 },
  { city: 'Moscow', country: 'RU', lat: 55.7558, lng: 37.6173 },
  { city: 'São Paulo', country: 'BR', lat: -23.5505, lng: -46.6333 },
  { city: 'Dubai', country: 'AE', lat: 25.2048, lng: 55.2708 },
  { city: 'Singapore', country: 'SG', lat: 1.3521, lng: 103.8198 },
];

const devices = ['iPhone 15', 'Samsung Galaxy S24', 'MacBook Pro', 'Windows Desktop', 'iPad Pro', 'Pixel 8', 'Unknown Device', 'Linux Server'];

const userNames = [
  'Alice Johnson', 'Bob Smith', 'Charlie Brown', 'Diana Prince', 'Edward Norton',
  'Fiona Apple', 'George Wilson', 'Hannah Montana', 'Ivan Petrov', 'Julia Chen',
  'Kevin Hart', 'Laura Palmer', 'Mike Ross', 'Nina Williams', 'Oscar Martinez',
];

const channels = ['online', 'pos', 'atm', 'mobile', 'wire'];
const txTypes = ['purchase', 'transfer', 'withdrawal', 'deposit', 'refund'];

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateTransaction(userName, isFraud = false) {
  const loc = pick(locations);
  const isForeign = loc.country !== 'US';
  const isNewDevice = Math.random() < 0.2;
  const hour = rand(0, 23);
  const isOddHour = hour < 5 || hour > 22;

  let amount, riskScore, reasons;

  if (isFraud) {
    amount = rand(1000, 50000);
    riskScore = rand(65, 98);
    reasons = [];
    if (amount > 5000) reasons.push('Unusually high transaction amount');
    if (amount > 10000) reasons.push('Amount exceeds $10,000 threshold');
    if (isForeign) reasons.push(`Foreign transaction from ${loc.city}, ${loc.country}`);
    if (isNewDevice) reasons.push('Transaction from new/unrecognized device');
    if (isOddHour) reasons.push(`Transaction at unusual hour (${hour}:00)`);
    if (Math.random() < 0.3) reasons.push('Rapid succession of transactions detected');
    if (Math.random() < 0.2) reasons.push('Transaction pattern inconsistent with user history');
  } else {
    amount = rand(5, 3000);
    riskScore = rand(0, 35);
    reasons = [];
  }

  const isSuspicious = !isFraud && riskScore > 25;
  if (isSuspicious) {
    riskScore = rand(35, 65);
    if (isForeign) reasons.push(`Foreign transaction from ${loc.city}`);
    if (amount > 2000) reasons.push('Higher than average amount');
  }

  const label = isFraud ? 'fraud' : isSuspicious ? 'suspicious' : 'legit';
  const daysAgo = rand(0, 90);
  const createdAt = new Date(Date.now() - daysAgo * 86400000 - rand(0, 86400000));

  return {
    amount: parseFloat(amount.toFixed(2)),
    currency: 'USD',
    merchantName: pick(merchants),
    merchantCategory: pick(categories),
    description: `${pick(txTypes)} at ${pick(merchants)}`,
    userName,
    userEmail: userName.toLowerCase().replace(' ', '.') + '@email.com',
    location: `${loc.city}, ${loc.country}`,
    country: loc.country,
    latitude: loc.lat + (Math.random() - 0.5) * 0.1,
    longitude: loc.lng + (Math.random() - 0.5) * 0.1,
    device: pick(devices),
    ipAddress: `${rand(1, 255)}.${rand(1, 255)}.${rand(1, 255)}.${rand(1, 255)}`,
    label,
    riskScore,
    fraudProbability: riskScore / 100,
    reasons,
    investigationStatus: isFraud ? pick(['pending', 'investigating']) : 'pending',
    transactionType: pick(txTypes),
    channel: pick(channels),
    createdAt,
  };
}

async function seedDatabase() {
  try {
    await connectDB();
    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Transaction.deleteMany({}),
      Alert.deleteMany({}),
    ]);

    // Create users
    console.log('👤 Creating users...');
    const users = await User.create([
      { name: 'Admin User', email: 'admin@shieldiq.com', password: 'admin123', role: 'admin' },
      { name: 'Analyst User', email: 'analyst@shieldiq.com', password: 'analyst123', role: 'analyst' },
      { name: 'Regular User', email: 'user@shieldiq.com', password: 'user123', role: 'user' },
    ]);
    console.log(`   ✅ Created ${users.length} users`);

    // Generate transactions
    console.log('💳 Generating transactions...');
    const transactions = [];

    // ~85% legit, ~10% suspicious, ~5% fraud
    for (let i = 0; i < 800; i++) {
      const userName = pick(userNames);
      transactions.push(generateTransaction(userName, false));
    }
    for (let i = 0; i < 50; i++) {
      const userName = pick(userNames);
      const tx = generateTransaction(userName, false);
      tx.riskScore = rand(35, 65);
      tx.label = 'suspicious';
      tx.fraudProbability = tx.riskScore / 100;
      if (tx.reasons.length === 0) tx.reasons.push('Unusual spending pattern');
      transactions.push(tx);
    }
    for (let i = 0; i < 50; i++) {
      const userName = pick(userNames);
      transactions.push(generateTransaction(userName, true));
    }

    const createdTx = await Transaction.insertMany(transactions);
    console.log(`   ✅ Created ${createdTx.length} transactions`);

    // Generate alerts from fraud/suspicious transactions
    console.log('🚨 Generating alerts...');
    const alertTx = createdTx.filter(tx => tx.label !== 'legit' && tx.riskScore > 40);
    const alerts = alertTx.slice(0, 30).map(tx => ({
      title: tx.label === 'fraud'
        ? `🚨 Fraud Detected: $${tx.amount.toLocaleString()} at ${tx.merchantName}`
        : `⚠️ Suspicious Activity: $${tx.amount.toLocaleString()} at ${tx.merchantName}`,
      message: `Transaction by ${tx.userName} from ${tx.location} — Risk Score: ${tx.riskScore}%. ${tx.reasons.join('. ')}`,
      severity: tx.riskScore > 80 ? 'critical' : tx.riskScore > 60 ? 'high' : 'medium',
      status: pick(['active', 'active', 'active', 'investigating', 'resolved']),
      type: 'fraud',
      transactionId: tx._id,
      metadata: {
        amount: tx.amount,
        location: tx.location,
        riskScore: tx.riskScore,
        merchantName: tx.merchantName,
      },
      createdAt: tx.createdAt,
    }));

    const createdAlerts = await Alert.insertMany(alerts);
    console.log(`   ✅ Created ${createdAlerts.length} alerts`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  Demo Credentials:');
    console.log('  Admin:   admin@shieldiq.com / admin123');
    console.log('  Analyst: analyst@shieldiq.com / analyst123');
    console.log('  User:    user@shieldiq.com / user123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
}

seedDatabase();
