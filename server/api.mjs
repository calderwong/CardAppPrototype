import http from 'http';
import url from 'url';
import { createClient } from 'redis';
import { mockAvatars, mockCards, mockTransactions } from '../src/data/mockData.js';

const PORT = 8888;

// Initialize Redis client with graceful in-memory fallback
let redisClient = null;
try {
  if (process.env.HAPA_BANK_REDIS_URL) {
  redisClient = createClient({
    url: process.env.HAPA_BANK_REDIS_URL,
    socket: { connectTimeout: 1000, reconnectStrategy: false }
  });
  redisClient.on('error', (err) => {
    console.error('[Redis Client Error]', err.message);
  });
  await redisClient.connect();
  console.log('[Redis] Optional demo cache connected');
  }
} catch (e) {
  console.warn('[Redis] Connection failed. API server will run with in-memory fallbacks.', e.message);
  redisClient = null;
}

const serveJSON = (res, data, status = 200) => {
  data = typeof data === 'string' ? JSON.parse(data) : data;
  data = { ...data, scope: 'simulation-only', verified_signatures: false, real_banking: false };
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Origin, X-Requested-With, Content-Type, Accept',
    'Access-Control-Allow-Methods': 'GET, OPTIONS'
  });
  res.end(typeof data === 'string' ? data : JSON.stringify(data));
};

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;
  const method = req.method;

  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Origin, X-Requested-With, Content-Type, Accept',
      'Access-Control-Allow-Methods': 'GET, OPTIONS'
    });
    res.end();
    return;
  }

  // Route matches
  if (path === '/health') {
    serveJSON(res, { ok: true, status: 'demo-responsive', service: 'Hapa Bank demo API', timestamp: new Date().toISOString() });
  } else if (path === '/capabilities') {
    serveJSON(res, {
      ok: true,
      capabilities: [
        { name: 'bootstrap', description: 'Fetch consolidated genesis block sets' },
        { name: 'accounts', description: 'Retrieve debit accounts balances & routing telemetry' },
        { name: 'cards', description: 'Query card details, Hypercore DIDs, and status' },
        { name: 'transactions', description: 'Query simulated records; signatures and replication unverified' }
      ],
      endpoints: [
        '/health',
        '/capabilities',
        '/v1/ledger-data',
        '/v1/avatars',
        '/v1/cards',
        '/v1/transactions',
        '/v1/guild-summary'
      ]
    });
  } else if (path === '/v1/ledger-data') {
    const cacheKey = 'hapa:bank:ledger-data';
    
    // Check Redis cache first
    if (redisClient) {
      try {
        const cached = await redisClient.get(cacheKey);
        if (cached) {
          serveJSON(res, cached);
          return;
        }
      } catch (err) {
        console.error('[Redis Cache GET Error]', err.message);
      }
    }

    // Cache miss: prepare dataset
    const payload = {
      avatars: mockAvatars,
      cards: mockCards,
      transactions: mockTransactions
    };
    const stringified = JSON.stringify({ ok: true, data: payload });

    // Cache stringified payload in Redis (expires in 1 hour)
    if (redisClient) {
      try {
        await redisClient.set(cacheKey, stringified, { EX: 3600 });
        console.log('[Redis] Cached ledger-data for 3600s');
      } catch (err) {
        console.error('[Redis Cache SET Error]', err.message);
      }
    }

    serveJSON(res, stringified);
  } else if (path === '/v1/avatars') {
    serveJSON(res, { ok: true, data: mockAvatars });
  } else if (path === '/v1/cards') {
    const avatarId = parsedUrl.query.avatarId;
    let filteredCards = mockCards;
    if (avatarId) {
      filteredCards = mockCards.filter(c => c.avatarId === avatarId);
    }
    serveJSON(res, { ok: true, data: filteredCards });
  } else if (path === '/v1/transactions') {
    const avatarId = parsedUrl.query.avatarId;
    const cardId = parsedUrl.query.cardId;
    let filteredTx = mockTransactions;
    
    if (cardId) {
      filteredTx = mockTransactions.filter(t => t.cardId === parseInt(cardId, 10));
    } else if (avatarId) {
      // Find debit cards for avatar
      const userCards = mockCards.filter(c => c.avatarId === avatarId).map(c => c.id);
      filteredTx = mockTransactions.filter(t => userCards.includes(t.cardId));
    }
    serveJSON(res, { ok: true, data: filteredTx });
  } else if (path === '/v1/guild-summary') {
    const cacheKey = 'hapa:bank:guild-summary';

    // Check Redis cache first
    if (redisClient) {
      try {
        const cached = await redisClient.get(cacheKey);
        if (cached) {
          serveJSON(res, cached);
          return;
        }
      } catch (err) {
        console.error('[Redis Cache GET Error]', err.message);
      }
    }

    // Cache miss: calculate summary
    const totalAvatars = mockAvatars.length;
    let totalDebitBalance = 0;
    let totalCreditBalance = 0;
    let totalCreditLimit = 0;
    
    mockAvatars.forEach(av => {
      const debitCard = mockCards.find(c => c.avatarId === av.id && c.cardType === 'debit') || { balance: av.balance };
      const creditCard = mockCards.find(c => c.avatarId === av.id && c.cardType === 'credit') || { balance: 0, limit: 7643 };
      
      const debitBalance = debitCard.balance;
      const seedVal = (av.name.charCodeAt(0) || 1) + (av.name.charCodeAt(av.name.length - 1) || 1);
      const creditLimit = creditCard.limit || 7643;
      const creditBalance = Math.round((debitBalance * 0.08 + (seedVal * 12)) % (creditLimit * 0.28));
      
      totalDebitBalance += debitBalance;
      totalCreditBalance += creditBalance;
      totalCreditLimit += creditLimit;
    });

    let totalSizeBytes = 0;
    let totalImageSize = 0;
    let totalVideoSize = 0;
    let totalMindSize = 0;
    let totalSecondBrainSize = 0;
    let totalWikiSize = 0;
    let totalGuildLibraryCardsSize = 0;
    let totalTarotCardsSize = 0;
    let totalItemCardsSize = 0;

    mockTransactions.forEach(t => {
      const card = mockCards.find(c => c.id === t.cardId);
      if (card && card.cardType === 'debit') {
        const size = t.hypercore?.sizeBytes || 0;
        totalSizeBytes += size;
        if (t.amount === 1.0) {
          totalImageSize += size;
        } else if (t.amount === 10.0) {
          totalVideoSize += size;
        } else if (t.amount === 0.01) {
          totalMindSize += size;
        } else if (t.amount === 0.1) {
          if (t.hypercore?.uri?.includes(':secondbrain:')) {
            totalSecondBrainSize += size;
          } else if (t.hypercore?.uri?.includes(':wiki:')) {
            totalWikiSize += size;
          }
        } else if (t.amount === 100.0) {
          totalGuildLibraryCardsSize += size;
        } else if (t.amount === 50.0) {
          totalTarotCardsSize += size;
        } else if (t.amount === 25.0) {
          totalItemCardsSize += size;
        }
      }
    });

    const totalImages = mockTransactions.filter(t => t.amount === 1.0).length;
    const totalVideos = mockTransactions.filter(t => t.amount === 10.0).length;
    const totalMindRecords = mockTransactions.filter(t => t.amount === 0.01).length;
    const totalSecondBrainRecords = mockTransactions.filter(t => t.amount === 0.1 && t.hypercore?.uri?.includes(':secondbrain:')).length;
    const totalWikiRecords = mockTransactions.filter(t => t.amount === 0.1 && t.hypercore?.uri?.includes(':wiki:')).length;
    const totalGuildLibraryCards = mockTransactions.filter(t => t.amount === 100.0).length;
    const totalTarotCards = mockTransactions.filter(t => t.amount === 50.0).length;
    const totalItemCards = mockTransactions.filter(t => t.amount === 25.0).length;
    const totalAssets = totalImages + totalVideos + totalMindRecords + totalSecondBrainRecords + totalWikiRecords + totalGuildLibraryCards + totalTarotCards + totalItemCards;

    const totalGB = totalSizeBytes > 0 ? (totalSizeBytes / (1024 * 1024 * 1024)) : 0;
    const totalMB = totalSizeBytes > 0 ? (totalSizeBytes / (1024 * 1024)) : 0;
    const creditsPerGB = totalGB > 0 ? (totalDebitBalance / totalGB) : 0;
    const creditsPerMB = totalMB > 0 ? (totalDebitBalance / totalMB) : 0;

    const summaryResult = {
      ok: true,
      data: {
        totalAvatars,
        totalDebitBalance,
        totalCreditBalance,
        totalCreditLimit,
        totalImages,
        totalVideos,
        totalMindRecords,
        totalSecondBrainRecords,
        totalWikiRecords,
        totalGuildLibraryCards,
        totalTarotCards,
        totalItemCards,
        totalAssets,
        totalSizeBytes,
        totalImageSize,
        totalVideoSize,
        totalMindSize,
        totalSecondBrainSize,
        totalWikiSize,
        totalGuildLibraryCardsSize,
        totalTarotCardsSize,
        totalItemCardsSize,
        avgDebitBalance: totalDebitBalance / totalAvatars,
        avgCreditBalance: totalCreditBalance / totalAvatars,
        avgUtilization: totalCreditLimit > 0 ? totalCreditBalance / totalCreditLimit : 0,
        avgAssetsPerAvatar: totalAssets / totalAvatars,
        avgSizeBytesPerAvatar: totalSizeBytes / totalAvatars,
        creditsPerGB,
        creditsPerMB
      }
    };
    const stringified = JSON.stringify(summaryResult);

    if (redisClient) {
      try {
        await redisClient.set(cacheKey, stringified, { EX: 1800 }); // Cache for 30 min
        console.log('[Redis] Cached guild-summary for 1800s');
      } catch (err) {
        console.error('[Redis Cache SET Error]', err.message);
      }
    }

    serveJSON(res, stringified);
  } else {
    serveJSON(res, { ok: false, error: 'Route not found' }, 404);
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[API] Hapa Bank Server listening on http://127.0.0.1:${PORT}`);
});
