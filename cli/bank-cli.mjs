import { mockAvatars, mockCards, mockTransactions } from '../src/data/mockData.js';

const args = process.argv.slice(2);
const command = args[0] || 'help';

// Simple flag parser (e.g. --avatarId=red-reaper)
const flags = {};
args.forEach(arg => {
  if (arg.startsWith('--')) {
    const [key, val] = arg.slice(2).split('=');
    flags[key] = val;
  }
});

const printJSON = (obj) => {
  console.log(JSON.stringify({ ...obj, scope: 'simulation-only', verified_signatures: false, real_banking: false }, null, 2));
};

const showHelp = () => {
  console.log(`
Hapa Bank API CLI Interface
Source demo; design acceptance unverified

Usage:
  node cli/bank-cli.mjs [command] [options]

Commands:
  health                     Retrieve service health status
  capabilities               List capabilities and available endpoints
  avatars                    List all avatars in the database
  cards                      Query cards, optional --avatarId
  transactions               Query transaction logs, optional --avatarId or --cardId

Examples:
  node cli/bank-cli.mjs cards --avatarId=red-reaper
  node cli/bank-cli.mjs transactions --avatarId=red-reaper
  node cli/bank-cli.mjs guild-summary
`);
};

const run_id = `run-${Math.random().toString(36).substring(2, 8)}`;
const startTime = Date.now();

try {
  switch (command) {
    case 'health':
      printJSON({
        ok: true,
        run_id,
        steps_results: [{
          name: 'health_check',
          ok: true,
          duration_seconds: (Date.now() - startTime) / 1000,
          error: null,
          data: { status: 'source-only-demo', service: 'Hapa Bank CLI simulation', runtime: 'unprobed' }
        }]
      });
      break;

    case 'capabilities':
      printJSON({
        ok: true,
        run_id,
        steps_results: [{
          name: 'capabilities_check',
          ok: true,
          duration_seconds: (Date.now() - startTime) / 1000,
          error: null,
          data: {
            capabilities: [
              { name: 'accounts', description: 'Retrieve debit accounts balances & routing telemetry' },
              { name: 'cards', description: 'Query card details, Hypercore DIDs, and status' },
              { name: 'transactions', description: 'Query simulated records; signatures and replication unverified' },
              { name: 'guild-summary', description: 'Aggregate financial and asset metrics across all guild avatars' }
            ]
          }
        }]
      });
      break;

    case 'avatars':
      printJSON({
        ok: true,
        run_id,
        steps_results: [{
          name: 'avatars_list',
          ok: true,
          duration_seconds: (Date.now() - startTime) / 1000,
          error: null,
          data: mockAvatars
        }]
      });
      break;

    case 'cards': {
      const avatarId = flags.avatarId;
      let filtered = mockCards;
      if (avatarId) {
        filtered = mockCards.filter(c => c.avatarId === avatarId);
      }
      printJSON({
        ok: true,
        run_id,
        steps_results: [{
          name: 'cards_query',
          ok: true,
          duration_seconds: (Date.now() - startTime) / 1000,
          error: null,
          data: filtered
        }]
      });
      break;
    }

    case 'transactions': {
      const avatarId = flags.avatarId;
      const cardId = flags.cardId;
      let filtered = mockTransactions;

      if (cardId) {
        filtered = mockTransactions.filter(t => t.cardId === parseInt(cardId, 10));
      } else if (avatarId) {
        const userCardIds = mockCards.filter(c => c.avatarId === avatarId).map(c => c.id);
        filtered = mockTransactions.filter(t => userCardIds.includes(t.cardId));
      }

      printJSON({
        ok: true,
        run_id,
        steps_results: [{
          name: 'transactions_query',
          ok: true,
          duration_seconds: (Date.now() - startTime) / 1000,
          error: null,
          data: filtered
        }]
      });
      break;
    }

    case 'guild-summary': {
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

      printJSON({
        ok: true,
        run_id,
        steps_results: [{
          name: 'guild_summary',
          ok: true,
          duration_seconds: (Date.now() - startTime) / 1000,
          error: null,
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
        }]
      });
      break;
    }

    case 'help':
      showHelp();
      break;
    default:
      printJSON({ok:false,error:'unknown_command'});
      process.exitCode=1;
  }
} catch (err) {
  printJSON({
    ok: false,
    run_id,
    steps_results: [{
      name: command,
      ok: false,
      duration_seconds: (Date.now() - startTime) / 1000,
      error: err.message,
      data: null
    }]
  });
  process.exit(1);
}
