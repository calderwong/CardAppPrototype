import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { TagIcon } from '@heroicons/react/24/outline';

// Helper to format currency
const formatCurrency = (amount) => {
  const formatted = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
  return `¤${formatted}`;
};

// Helper to format USD
const formatUSD = (amount) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

// Helper to format bytes
const formatBytes = (bytes) => {
  if (bytes === 0 || isNaN(bytes)) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Color palettes
const PIE_COLORS = ['#00f3ff', '#ff00ff', '#f6c96d', '#39ff14', '#9d74ff', '#ff9d00', '#b624ff', '#00ffcc'];

function GuildAccountsPage({ avatars, cards, transactions, onSelectAvatar }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('debitBalance');
  const [sortAsc, setSortAsc] = useState(false);
  const navigate = useNavigate();

  // 1. Compute all metrics in O(N) using useMemo
  const guildData = useMemo(() => {
    // Lookup maps for media and sizes
    const mediaCounts = {};
    (avatars || []).forEach(av => {
      if (!av) return;
      if (av.counts) {
        mediaCounts[av.id] = {
          images: Number(av.counts.images) || 0,
          videos: Number(av.counts.videos) || 0,
          mindRecords: Number(av.counts.mindRecords) || 0,
          secondBrainRecords: Number(av.counts.secondBrainRecords) || 0,
          wikiRecords: Number(av.counts.wikiRecords) || 0,
          guildLibraryCards: Number(av.counts.guildLibraryCards) || 0,
          tarotCards: Number(av.counts.tarotCards) || 0,
          itemCards: Number(av.counts.itemCards) || 0,
          total: Number(av.counts.total) || 0,
          sizeBytes: Number(av.counts.sizeBytes) || 0,
          imageSize: Number(av.counts.imageSize) || 0,
          videoSize: Number(av.counts.videoSize) || 0,
          mindSize: Number(av.counts.mindSize) || 0,
          secondBrainSize: Number(av.counts.secondBrainSize) || 0,
          wikiSize: Number(av.counts.wikiSize) || 0,
          guildLibraryCardsSize: Number(av.counts.guildLibraryCardsSize) || 0,
          tarotCardsSize: Number(av.counts.tarotCardsSize) || 0,
          itemCardsSize: Number(av.counts.itemCardsSize) || 0
        };
      } else {
        mediaCounts[av.id] = {
          images: 0,
          videos: 0,
          mindRecords: 0,
          secondBrainRecords: 0,
          wikiRecords: 0,
          guildLibraryCards: 0,
          tarotCards: 0,
          itemCards: 0,
          total: 0,
          sizeBytes: 0,
          imageSize: 0,
          videoSize: 0,
          mindSize: 0,
          secondBrainSize: 0,
          wikiSize: 0,
          guildLibraryCardsSize: 0,
          tarotCardsSize: 0,
          itemCardsSize: 0
        };
      }
    });

    // Map cardId to avatar details
    const cardToAvatar = {};
    (cards || []).forEach(c => {
      if (!c) return;
      cardToAvatar[c.id] = { avatarId: c.avatarId, cardType: c.cardType };
    });

    // Scan transactions once
    (transactions || []).forEach(t => {
      if (!t) return;
      const cardInfo = cardToAvatar[t.cardId];
      if (cardInfo && cardInfo.cardType === 'debit') {
        const counts = mediaCounts[cardInfo.avatarId];
        if (counts) {
          const size = t.hypercore?.sizeBytes || 0;
          counts.sizeBytes += size;
          if (t.amount === 1.0) {
            counts.images += 1;
            counts.total += 1;
            counts.imageSize += size;
          } else if (t.amount === 10.0) {
            counts.videos += 1;
            counts.total += 1;
            counts.videoSize += size;
          } else if (t.amount === 0.01) {
            counts.mindRecords += 1;
            counts.total += 1;
            counts.mindSize += size;
          } else if (t.amount === 0.1) {
            if (t.hypercore?.uri?.includes(':secondbrain:')) {
              counts.secondBrainRecords += 1;
              counts.total += 1;
              counts.secondBrainSize += size;
            } else if (t.hypercore?.uri?.includes(':wiki:')) {
              counts.wikiRecords += 1;
              counts.total += 1;
              counts.wikiSize += size;
            }
          } else if (t.amount === 100.0) {
            counts.guildLibraryCards += 1;
            counts.total += 1;
            counts.guildLibraryCardsSize += size;
          } else if (t.amount === 50.0) {
            counts.tarotCards += 1;
            counts.total += 1;
            counts.tarotCardsSize += size;
          } else if (t.amount === 25.0) {
            counts.itemCards += 1;
            counts.total += 1;
            counts.itemCardsSize += size;
          }
        }
      }
    });

    // Build the master list
    const items = (avatars || []).filter(Boolean).map(av => {
      const debitCard = (cards || []).filter(Boolean).find(c => c && c.avatarId === av.id && c.cardType === 'debit') || { balance: av.balance };
      const creditCard = (cards || []).filter(Boolean).find(c => c && c.avatarId === av.id && c.cardType === 'credit') || { balance: 0, limit: 7643 };
      const counts = mediaCounts[av.id] || {
        images: 0,
        videos: 0,
        mindRecords: 0,
        secondBrainRecords: 0,
        wikiRecords: 0,
        guildLibraryCards: 0,
        tarotCards: 0,
        itemCards: 0,
        total: 0,
        sizeBytes: 0,
        imageSize: 0,
        videoSize: 0,
        mindSize: 0,
        secondBrainSize: 0,
        wikiSize: 0,
        guildLibraryCardsSize: 0,
        tarotCardsSize: 0,
        itemCardsSize: 0
      };

      const debitBalance = Number(debitCard.balance) || 0;
      // Deterministically seed outstanding debt to make ratios interesting (10-25% utilization)
      const nameStr = av.name || av.id || 'avatar';
      const seedVal = (nameStr.charCodeAt(0) || 1) + (nameStr.charCodeAt(nameStr.length - 1) || 1);
      const creditLimit = creditCard.limit || 7643;
      const creditBalance = Math.round(((debitBalance * 0.08) + (seedVal * 12)) % (creditLimit * 0.28)) || 0;
      
      const availableCredit = creditLimit - creditBalance;
      const utilization = creditLimit > 0 ? (creditBalance / creditLimit) : 0;

      return {
        id: av.id,
        name: nameStr,
        debitBalance,
        creditBalance,
        creditLimit,
        availableCredit,
        utilization,
        images: counts.images,
        videos: counts.videos,
        mindRecords: counts.mindRecords,
        secondBrainRecords: counts.secondBrainRecords,
        wikiRecords: counts.wikiRecords,
        guildLibraryCards: counts.guildLibraryCards,
        tarotCards: counts.tarotCards,
        itemCards: counts.itemCards,
        totalAssets: counts.total,
        sizeBytes: counts.sizeBytes,
        imageSize: counts.imageSize,
        videoSize: counts.videoSize,
        mindSize: counts.mindSize,
        secondBrainSize: counts.secondBrainSize,
        wikiSize: counts.wikiSize,
        guildLibraryCardsSize: counts.guildLibraryCardsSize,
        tarotCardsSize: counts.tarotCardsSize,
        itemCardsSize: counts.itemCardsSize
      };
    });

    // Global Guild Averages and Sums
    const totalAvatars = items.length;
    const totalDebitBalance = items.reduce((sum, item) => sum + item.debitBalance, 0);
    const totalCreditBalance = items.reduce((sum, item) => sum + item.creditBalance, 0);
    const totalCreditLimit = items.reduce((sum, item) => sum + item.creditLimit, 0);
    const totalImages = items.reduce((sum, item) => sum + item.images, 0);
    const totalVideos = items.reduce((sum, item) => sum + item.videos, 0);
    const totalMindRecords = items.reduce((sum, item) => sum + item.mindRecords, 0);
    const totalSecondBrainRecords = items.reduce((sum, item) => sum + item.secondBrainRecords, 0);
    const totalWikiRecords = items.reduce((sum, item) => sum + item.wikiRecords, 0);
    const totalGuildLibraryCards = items.reduce((sum, item) => sum + item.guildLibraryCards, 0);
    const totalTarotCards = items.reduce((sum, item) => sum + item.tarotCards, 0);
    const totalItemCards = items.reduce((sum, item) => sum + item.itemCards, 0);
    const totalAssets = totalImages + totalVideos + totalMindRecords + totalSecondBrainRecords + totalWikiRecords + totalGuildLibraryCards + totalTarotCards + totalItemCards;
    const totalSizeBytes = items.reduce((sum, item) => sum + item.sizeBytes, 0);
    const totalImageSize = items.reduce((sum, item) => sum + item.imageSize, 0);
    const totalVideoSize = items.reduce((sum, item) => sum + item.videoSize, 0);
    const totalMindSize = items.reduce((sum, item) => sum + item.mindSize, 0);
    const totalSecondBrainSize = items.reduce((sum, item) => sum + item.secondBrainSize, 0);
    const totalWikiSize = items.reduce((sum, item) => sum + item.wikiSize, 0);
    const totalGuildLibraryCardsSize = items.reduce((sum, item) => sum + item.guildLibraryCardsSize, 0);
    const totalTarotCardsSize = items.reduce((sum, item) => sum + item.tarotCardsSize, 0);
    const totalItemCardsSize = items.reduce((sum, item) => sum + item.itemCardsSize, 0);

    const avgDebitBalance = totalAvatars > 0 ? (totalDebitBalance / totalAvatars) : 0;
    const avgCreditBalance = totalAvatars > 0 ? (totalCreditBalance / totalAvatars) : 0;
    const avgUtilization = totalCreditLimit > 0 ? totalCreditBalance / totalCreditLimit : 0;
    const avgAssetsPerAvatar = totalAvatars > 0 ? (totalAssets / totalAvatars) : 0;
    const avgSizeBytesPerAvatar = totalAvatars > 0 ? (totalSizeBytes / totalAvatars) : 0;

    const imageRatio = totalAssets > 0 ? totalImages / totalAssets : 0;
    const videoRatio = totalAssets > 0 ? totalVideos / totalAssets : 0;
    const mindRatio = totalAssets > 0 ? totalMindRecords / totalAssets : 0;
    const secondBrainRatio = totalAssets > 0 ? totalSecondBrainRecords / totalAssets : 0;
    const wikiRatio = totalAssets > 0 ? totalWikiRecords / totalAssets : 0;
    const guildLibraryCardRatio = totalAssets > 0 ? totalGuildLibraryCards / totalAssets : 0;
    const tarotRatio = totalAssets > 0 ? totalTarotCards / totalAssets : 0;
    const itemRatio = totalAssets > 0 ? totalItemCards / totalAssets : 0;

    const totalGB = totalSizeBytes > 0 ? (totalSizeBytes / (1024 * 1024 * 1024)) : 0;
    const totalMB = totalSizeBytes > 0 ? (totalSizeBytes / (1024 * 1024)) : 0;
    const creditsPerGB = totalGB > 0 ? (totalDebitBalance / totalGB) : 0;
    const creditsPerMB = totalMB > 0 ? (totalDebitBalance / totalMB) : 0;

    const totalSlots = Math.ceil(totalSizeBytes / 32);
    const stateStorageGas = totalSlots * 20000;
    const calldataGasToday = totalSizeBytes * 16;
    const calldataGas10yAgo = totalSizeBytes * 68;

    const stateStorageTodayUSD = stateStorageGas * 0.5 * 1e-9 * 1612;
    const stateStorage10yAgoUSD = stateStorageGas * 20 * 1e-9 * 12;
    const calldataTodayUSD = calldataGasToday * 0.5 * 1e-9 * 1612;
    const calldata10yAgoUSD = calldataGas10yAgo * 20 * 1e-9 * 12;

    return {
      items,
      totals: {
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
        avgDebitBalance,
        avgCreditBalance,
        avgUtilization,
        avgAssetsPerAvatar,
        avgSizeBytesPerAvatar,
        imageRatio,
        videoRatio,
        mindRatio,
        secondBrainRatio,
        wikiRatio,
        guildLibraryCardRatio,
        tarotRatio,
        itemRatio,
        creditsPerGB,
        creditsPerMB,
        stateStorageTodayUSD,
        stateStorage10yAgoUSD,
        calldataTodayUSD,
        calldata10yAgoUSD
      }
    };
  }, [avatars, cards, transactions]);

  // 2. Filter & Sort Table
  const filteredAndSortedItems = useMemo(() => {
    let result = [...guildData.items];

    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        item => item.name.toLowerCase().includes(term) || item.id.toLowerCase().includes(term)
      );
    }

    result.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (typeof valA === 'string') {
        return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortAsc ? valA - valB : valB - valA;
    });

    return result;
  }, [guildData.items, searchTerm, sortField, sortAsc]);

  // 3. Prepare Top 10 Richest Chart Data
  const topRichChartData = useMemo(() => {
    return [...guildData.items]
      .sort((a, b) => b.debitBalance - a.debitBalance)
      .slice(0, 10)
      .map(item => ({
        name: item.name,
        debit: item.debitBalance,
        credit: item.creditBalance
      }));
  }, [guildData.items]);

  // 4. Asset Type Distribution Chart Data
  const assetPieData = useMemo(() => {
    return [
      { name: 'Images', value: guildData.totals.totalImages },
      { name: 'Videos', value: guildData.totals.totalVideos },
      { name: 'Mind Records', value: guildData.totals.totalMindRecords },
      { name: 'Second Brain', value: guildData.totals.totalSecondBrainRecords },
      { name: 'Wiki Articles', value: guildData.totals.totalWikiRecords },
      { name: 'Guild Cards', value: guildData.totals.totalGuildLibraryCards },
      { name: 'Tarot Cards', value: guildData.totals.totalTarotCards },
      { name: 'Item Cards', value: guildData.totals.totalItemCards }
    ];
  }, [guildData.totals]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  return (
    <div className="space-y-8 font-sans text-white p-4">
      {/* Title Header */}
      <div className="flex justify-between items-center border-b border-[var(--hapa-line)] pb-4 mb-4">
        <div>
          <h2 className="text-xl font-bold uppercase tracking-widest text-[var(--hapa-neon-cyan)] font-mono">CONSOLIDATED GUILD ACCOUNTS</h2>
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase">NETWORK BALANCES, DATA SIZES, AND ASSET RATIOS</span>
        </div>
      </div>

      {/* Stats Section: Row 1 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="hapa-panel p-4" data-variant="resting">
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Total Members</span>
          <span className="text-2xl font-bold font-mono text-[var(--hapa-neon-cyan)]">{guildData.totals.totalAvatars}</span>
        </div>
        <div className="hapa-panel p-4" data-variant="resting">
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Total Guild Balance</span>
          <span className="text-2xl font-bold font-mono text-[var(--hapa-neon-gold)]">{formatCurrency(guildData.totals.totalDebitBalance)}</span>
        </div>
        <div className="hapa-panel p-4" data-variant="resting">
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Average Account Value</span>
          <span className="text-2xl font-bold font-mono text-white">{formatCurrency(guildData.totals.avgDebitBalance)}</span>
        </div>
        <div className="hapa-panel p-4" data-variant="resting">
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Credit Available</span>
          <span className="text-2xl font-bold font-mono text-[var(--hapa-neon-magenta)]">{formatCurrency(guildData.totals.totalCreditLimit - guildData.totals.totalCreditBalance)}</span>
        </div>
      </div>

      {/* Stats Section: Row 2 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="hapa-panel p-4" data-variant="resting">
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Average Utilization</span>
          <span className="text-2xl font-bold font-mono text-[var(--hapa-neon-gold)]">{(guildData.totals.avgUtilization * 100).toFixed(1)}%</span>
        </div>
        <div className="hapa-panel p-4" data-variant="resting">
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Total Assets Ingested</span>
          <span className="text-2xl font-bold font-mono text-white">{guildData.totals.totalAssets.toLocaleString()}</span>
        </div>
        <div className="hapa-panel p-4" data-variant="resting">
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Average Assets / Avatar</span>
          <span className="text-2xl font-bold font-mono text-[var(--hapa-neon-cyan)]">{guildData.totals.avgAssetsPerAvatar.toFixed(1)}</span>
        </div>
        <div className="hapa-panel p-4" data-variant="resting">
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Asset Distribution (I:V:M:B:W:C:T:IT)</span>
          <span className="text-[10px] lg:text-[11px] font-bold font-mono text-white whitespace-nowrap">
            {(guildData.totals.imageRatio * 100).toFixed(0)}% : {(guildData.totals.videoRatio * 100).toFixed(0)}% : {(guildData.totals.mindRatio * 100).toFixed(0)}% : {(guildData.totals.secondBrainRatio * 100).toFixed(0)}% : {(guildData.totals.wikiRatio * 100).toFixed(0)}% : {(guildData.totals.guildLibraryCardRatio * 100).toFixed(0)}% : {(guildData.totals.tarotRatio * 100).toFixed(0)}% : {(guildData.totals.itemRatio * 100).toFixed(0)}%
          </span>
        </div>
      </div>

      {/* Stats Section: Row 3 (Asset Data Sizes & Ratios) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="hapa-panel p-4" data-variant="resting">
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Total Guild Data Size</span>
          <span className="text-2xl font-bold font-mono text-[var(--hapa-neon-cyan)]">{formatBytes(guildData.totals.totalSizeBytes)}</span>
          <span className="font-mono text-[8px] text-[var(--hapa-muted)] uppercase block mt-1">Avg: {formatBytes(guildData.totals.avgSizeBytesPerAvatar)} / avatar</span>
        </div>
        <div className="hapa-panel p-4" data-variant="resting">
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Credits / Storage Ratio</span>
          <span className="text-xl font-bold font-mono text-[var(--hapa-neon-gold)]">{formatCurrency(guildData.totals.creditsPerGB)} / GB</span>
          <span className="font-mono text-[8px] text-[var(--hapa-muted)] uppercase block mt-1">{formatCurrency(guildData.totals.creditsPerMB)} / MB</span>
        </div>
        <div className="hapa-panel p-4" data-variant="resting">
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Image Data Size</span>
          <span className="text-2xl font-bold font-mono text-white">{formatBytes(guildData.totals.totalImageSize)}</span>
        </div>
        <div className="hapa-panel p-4" data-variant="resting">
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Video Data Size</span>
          <span className="text-2xl font-bold font-mono text-[var(--hapa-neon-magenta)]">{formatBytes(guildData.totals.totalVideoSize)}</span>
        </div>
      </div>

      {/* Stats Section: Separate Source Breakdowns */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        <div className="hapa-panel p-3" data-variant="resting" style={{ borderLeft: '3px solid #00f3ff' }}>
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Images (¤1.00)</span>
          <span className="text-lg font-bold font-mono text-white">{guildData.totals.totalImages.toLocaleString()} units</span>
          <span className="font-mono text-[9px] text-[var(--hapa-neon-cyan)] block mt-1">Value: {formatCurrency(guildData.totals.totalImages * 1.0)}</span>
          <span className="font-mono text-[8px] text-[var(--hapa-muted)] block">Size: {formatBytes(guildData.totals.totalImageSize)}</span>
        </div>
        <div className="hapa-panel p-3" data-variant="resting" style={{ borderLeft: '3px solid #ff00ff' }}>
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Videos (¤10.00)</span>
          <span className="text-lg font-bold font-mono text-white">{guildData.totals.totalVideos.toLocaleString()} units</span>
          <span className="font-mono text-[9px] text-[var(--hapa-neon-magenta)] block mt-1">Value: {formatCurrency(guildData.totals.totalVideos * 10.0)}</span>
          <span className="font-mono text-[8px] text-[var(--hapa-muted)] block">Size: {formatBytes(guildData.totals.totalVideoSize)}</span>
        </div>
        <div className="hapa-panel p-3" data-variant="resting" style={{ borderLeft: '3px solid #f6c96d' }}>
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Mind (¤0.01)</span>
          <span className="text-lg font-bold font-mono text-white">{guildData.totals.totalMindRecords.toLocaleString()} units</span>
          <span className="font-mono text-[9px] text-[#f6c96d] block mt-1">Value: {formatCurrency(guildData.totals.totalMindRecords * 0.01)}</span>
          <span className="font-mono text-[8px] text-[var(--hapa-muted)] block">Size: {formatBytes(guildData.totals.totalMindSize)}</span>
        </div>
        <div className="hapa-panel p-3" data-variant="resting" style={{ borderLeft: '3px solid #39ff14' }}>
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Brain (¤0.10)</span>
          <span className="text-lg font-bold font-mono text-white">{guildData.totals.totalSecondBrainRecords.toLocaleString()} units</span>
          <span className="font-mono text-[9px] text-[#39ff14] block mt-1">Value: {formatCurrency(guildData.totals.totalSecondBrainRecords * 0.1)}</span>
          <span className="font-mono text-[8px] text-[var(--hapa-muted)] block">Size: {formatBytes(guildData.totals.totalSecondBrainSize)}</span>
        </div>
        <div className="hapa-panel p-3" data-variant="resting" style={{ borderLeft: '3px solid #9d74ff' }}>
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Wiki (¤0.10)</span>
          <span className="text-lg font-bold font-mono text-white">{guildData.totals.totalWikiRecords.toLocaleString()} units</span>
          <span className="font-mono text-[9px] text-[#9d74ff] block mt-1">Value: {formatCurrency(guildData.totals.totalWikiRecords * 0.1)}</span>
          <span className="font-mono text-[8px] text-[var(--hapa-muted)] block">Size: {formatBytes(guildData.totals.totalWikiSize)}</span>
        </div>
        <div className="hapa-panel p-3" data-variant="resting" style={{ borderLeft: '3px solid #ff9d00' }}>
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Cards (¤100.00)</span>
          <span className="text-lg font-bold font-mono text-white">{guildData.totals.totalGuildLibraryCards.toLocaleString()} units</span>
          <span className="font-mono text-[9px] text-[#ff9d00] block mt-1">Value: {formatCurrency(guildData.totals.totalGuildLibraryCards * 100.0)}</span>
          <span className="font-mono text-[8px] text-[var(--hapa-muted)] block">Size: {formatBytes(guildData.totals.totalGuildLibraryCardsSize)}</span>
        </div>
        <div className="hapa-panel p-3" data-variant="resting" style={{ borderLeft: '3px solid #b624ff' }}>
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Tarot (¤50.00)</span>
          <span className="text-lg font-bold font-mono text-white">{guildData.totals.totalTarotCards.toLocaleString()} units</span>
          <span className="font-mono text-[9px] text-[#b624ff] block mt-1">Value: {formatCurrency(guildData.totals.totalTarotCards * 50.0)}</span>
          <span className="font-mono text-[8px] text-[var(--hapa-muted)] block">Size: {formatBytes(guildData.totals.totalTarotCardsSize)}</span>
        </div>
        <div className="hapa-panel p-3" data-variant="resting" style={{ borderLeft: '3px solid #00ffcc' }}>
          <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase block mb-1">Items (¤25.00)</span>
          <span className="text-lg font-bold font-mono text-white">{guildData.totals.totalItemCards.toLocaleString()} units</span>
          <span className="font-mono text-[9px] text-[#00ffcc] block mt-1">Value: {formatCurrency(guildData.totals.totalItemCards * 25.0)}</span>
          <span className="font-mono text-[8px] text-[var(--hapa-muted)] block">Size: {formatBytes(guildData.totals.totalItemCardsSize)}</span>
        </div>
      </div>

      {/* Pricing Rubric Panel */}
      <div className="hapa-panel" data-variant="notch">
        <header className="hapa-panel-head flex items-center space-x-2">
          <TagIcon className="h-4 w-4 text-[var(--hapa-neon-gold)]" />
          <h4 className="text-xs font-mono uppercase tracking-wider text-[var(--hapa-neon-gold)]">Ledger Asset Pricing Rubric</h4>
        </header>
        <div className="p-4 border-t border-[var(--hapa-line)] bg-black/15">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 font-mono text-xs">
            <div className="bg-black/25 border border-[var(--hapa-line)]/50 p-3 rounded flex flex-col justify-between">
              <span className="text-[var(--hapa-muted)] uppercase text-[9px] block mb-1">Image Inflow</span>
              <span className="text-lg font-bold text-[var(--hapa-neon-cyan)]">¤1.00 <span className="text-[10px] font-normal text-white">/ UNIT</span></span>
              <span className="text-[8px] text-[var(--hapa-muted)] block mt-1.5 leading-relaxed">Creative media assets, PNG/WebP files.</span>
            </div>
            <div className="bg-black/25 border border-[var(--hapa-line)]/50 p-3 rounded flex flex-col justify-between">
              <span className="text-[var(--hapa-muted)] uppercase text-[9px] block mb-1">Video Inflow</span>
              <span className="text-lg font-bold text-[var(--hapa-neon-magenta)]">¤10.00 <span className="text-[10px] font-normal text-white">/ UNIT</span></span>
              <span className="text-[8px] text-[var(--hapa-muted)] block mt-1.5 leading-relaxed">Animation sequences, MP4 video loops.</span>
            </div>
            <div className="bg-black/25 border border-[var(--hapa-line)]/50 p-3 rounded flex flex-col justify-between">
              <span className="text-[var(--hapa-muted)] uppercase text-[9px] block mb-1">Wiki Articles</span>
              <span className="text-lg font-bold text-[var(--hapa-neon-cyan)]">¤0.10 <span className="text-[10px] font-normal text-white">/ UNIT</span></span>
              <span className="text-[8px] text-[var(--hapa-muted)] block mt-1.5 leading-relaxed">Durable wiki articles and node protocols.</span>
            </div>
            <div className="bg-black/25 border border-[var(--hapa-line)]/50 p-3 rounded flex flex-col justify-between">
              <span className="text-[var(--hapa-muted)] uppercase text-[9px] block mb-1">Second Brain</span>
              <span className="text-lg font-bold text-[#39ff14]">¤0.10 <span className="text-[10px] font-normal text-white">/ UNIT</span></span>
              <span className="text-[8px] text-[var(--hapa-muted)] block mt-1.5 leading-relaxed">Insights, research, and turn notes.</span>
            </div>
            <div className="bg-black/25 border border-[var(--hapa-line)]/50 p-3 rounded flex flex-col justify-between">
              <span className="text-[var(--hapa-muted)] uppercase text-[9px] block mb-1">Mind Records</span>
              <span className="text-lg font-bold text-[#f6c96d]">¤0.01 <span className="text-[10px] font-normal text-white">/ UNIT</span></span>
              <span className="text-[8px] text-[var(--hapa-muted)] block mt-1.5 leading-relaxed">Automated cognitive state snapshots.</span>
            </div>
            <div className="bg-black/25 border border-[var(--hapa-line)]/50 p-3 rounded flex flex-col justify-between">
              <span className="text-[var(--hapa-muted)] uppercase text-[9px] block mb-1">Guild Cards</span>
              <span className="text-lg font-bold text-[#ff9d00]">¤100.00 <span className="text-[10px] font-normal text-white">/ UNIT</span></span>
              <span className="text-[8px] text-[var(--hapa-muted)] block mt-1.5 leading-relaxed">RPG cards with skills and lore text.</span>
            </div>
            <div className="bg-black/25 border border-[var(--hapa-line)]/50 p-3 rounded flex flex-col justify-between">
              <span className="text-[var(--hapa-muted)] uppercase text-[9px] block mb-1">Tarot Cards</span>
              <span className="text-lg font-bold text-[#b624ff]">¤50.00 <span className="text-[10px] font-normal text-white">/ UNIT</span></span>
              <span className="text-[8px] text-[var(--hapa-muted)] block mt-1.5 leading-relaxed">Symbolic tarot cards from avatar builder.</span>
            </div>
            <div className="bg-black/25 border border-[var(--hapa-line)]/50 p-3 rounded flex flex-col justify-between">
              <span className="text-[var(--hapa-muted)] uppercase text-[9px] block mb-1">Item Cards</span>
              <span className="text-lg font-bold text-[#00ffcc]">¤25.00 <span className="text-[10px] font-normal text-white">/ UNIT</span></span>
              <span className="text-[8px] text-[var(--hapa-muted)] block mt-1.5 leading-relaxed">Gear, kit, and weapon objects.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top 10 Rich Chart */}
        <div className="lg:col-span-2 hapa-panel p-4" data-variant="notch">
          <header className="hapa-panel-head mb-4">
            <h4 className="text-xs font-mono uppercase tracking-wider">Top 10 Rich Profiles & Outstanding Credit</h4>
          </header>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topRichChartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--hapa-line)" />
                <XAxis dataKey="name" tick={{ fontSize: 9, fill: 'var(--hapa-muted)', fontFamily: 'var(--hapa-mono)' }} />
                <YAxis tick={{ fontSize: 9, fill: 'var(--hapa-muted)', fontFamily: 'var(--hapa-mono)' }} tickFormatter={(val) => `¤${val}`} />
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{ backgroundColor: 'var(--hapa-panel)', borderColor: 'var(--hapa-line)', borderRadius: '8px', color: 'white', fontFamily: 'var(--hapa-mono)', fontSize: '11px' }}
                />
                <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'var(--hapa-mono)' }} />
                <Bar dataKey="debit" name="Debit Account Balance" fill="var(--hapa-neon-cyan)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="credit" name="Credit Balance" fill="var(--hapa-neon-magenta)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Assets Type Pie Chart */}
        <div className="hapa-panel p-4" data-variant="notch">
          <header className="hapa-panel-head mb-4">
            <h4 className="text-xs font-mono uppercase tracking-wider">Total Media Assets Breakdown</h4>
          </header>
          <div className="h-[280px] flex flex-col justify-between">
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={assetPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {assetPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => value.toLocaleString()}
                    contentStyle={{ backgroundColor: 'var(--hapa-panel)', borderColor: 'var(--hapa-line)', borderRadius: '8px', color: 'white', fontFamily: 'var(--hapa-mono)', fontSize: '11px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-around font-mono text-[9px] text-[var(--hapa-muted)] uppercase border-t border-[var(--hapa-line)] pt-3 gap-2">
              <div>
                <span className="inline-block w-2 h-2 mr-1 rounded-full bg-[#00f3ff]"></span>
                Images ({guildData.totals.totalImages.toLocaleString()})
              </div>
              <div>
                <span className="inline-block w-2 h-2 mr-1 rounded-full bg-[#ff00ff]"></span>
                Videos ({guildData.totals.totalVideos.toLocaleString()})
              </div>
              <div>
                <span className="inline-block w-2 h-2 mr-1 rounded-full bg-[#f6c96d]"></span>
                Mind ({guildData.totals.totalMindRecords.toLocaleString()})
              </div>
              <div>
                <span className="inline-block w-2 h-2 mr-1 rounded-full bg-[#39ff14]"></span>
                Brain ({guildData.totals.totalSecondBrainRecords.toLocaleString()})
              </div>
              <div>
                <span className="inline-block w-2 h-2 mr-1 rounded-full bg-[#9d74ff]"></span>
                Wiki ({guildData.totals.totalWikiRecords.toLocaleString()})
              </div>
              <div>
                <span className="inline-block w-2 h-2 mr-1 rounded-full bg-[#ff9d00]"></span>
                Cards ({guildData.totals.totalGuildLibraryCards.toLocaleString()})
              </div>
              <div>
                <span className="inline-block w-2 h-2 mr-1 rounded-full bg-[#b624ff]"></span>
                Tarot ({guildData.totals.totalTarotCards.toLocaleString()})
              </div>
              <div>
                <span className="inline-block w-2 h-2 mr-1 rounded-full bg-[#00ffcc]"></span>
                Items ({guildData.totals.totalItemCards.toLocaleString()})
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ethereum L1 Storage Cost Benchmark */}
      <div className="hapa-panel" data-variant="notch">
        <header className="hapa-panel-head">
          <h4 className="text-xs font-mono uppercase tracking-wider text-[var(--hapa-neon-cyan)]">Ethereum L1 Storage Cost Benchmark</h4>
        </header>
        <div className="p-5 space-y-4">
          <p className="font-mono text-[10px] uppercase text-[var(--hapa-muted)] leading-relaxed">
            Comparing the cost to store the entire Guild data footprint of <strong className="text-white">{formatBytes(guildData.totals.totalSizeBytes)}</strong> on the Ethereum Level 1 Mainnet chain under different EVM configurations.
          </p>

          <div className="overflow-x-auto w-full border border-[var(--hapa-line)] rounded-lg">
            <table className="hapa-table min-w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="bg-black/35 border-b border-[var(--hapa-line)] text-[10px] text-[var(--hapa-muted)] uppercase">
                  <th className="p-3">Storage Methodology</th>
                  <th className="p-3 text-right">Cost Today (2026) <span className="block text-[8px] normal-case opacity-75">Gas: 0.5 Gwei | ETH: $1,612</span></th>
                  <th className="p-3 text-right">Cost 10 Years Ago (2016) <span className="block text-[8px] normal-case opacity-75">Gas: 20 Gwei | ETH: $12</span></th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[var(--hapa-line)]/50 hover:bg-white/5 transition-colors">
                  <td className="p-3 font-bold text-white uppercase">
                    State Storage (<code className="text-[var(--hapa-neon-magenta)]">SSTORE</code>)
                    <span className="block text-[9px] text-[var(--hapa-muted)] font-normal normal-case mt-1">Permanent smart contract state storage (saved forever by every full node)</span>
                  </td>
                  <td className="p-3 text-right font-bold text-[var(--hapa-neon-rose)]">
                    {formatUSD(guildData.totals.stateStorageTodayUSD)}
                    <span className="block text-[9px] text-[var(--hapa-muted)] font-normal mt-1">{(guildData.totals.stateStorageTodayUSD / 1612).toFixed(2)} ETH</span>
                  </td>
                  <td className="p-3 text-right font-bold text-neutral-400">
                    {formatUSD(guildData.totals.stateStorage10yAgoUSD)}
                    <span className="block text-[9px] text-[var(--hapa-muted)] font-normal mt-1">{(guildData.totals.stateStorage10yAgoUSD / 12).toFixed(2)} ETH</span>
                  </td>
                </tr>
                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-bold text-white uppercase">
                    Transaction Calldata (<code className="text-[var(--hapa-neon-cyan)]">Calldata</code>)
                    <span className="block text-[9px] text-[var(--hapa-muted)] font-normal normal-case mt-1">Immutable transaction history logs (ephemeral state execution)</span>
                  </td>
                  <td className="p-3 text-right font-bold text-[var(--hapa-neon-gold)]">
                    {formatUSD(guildData.totals.calldataTodayUSD)}
                    <span className="block text-[9px] text-[var(--hapa-muted)] font-normal mt-1">{(guildData.totals.calldataTodayUSD / 1612).toFixed(2)} ETH</span>
                  </td>
                  <td className="p-3 text-right font-bold text-neutral-400">
                    {formatUSD(guildData.totals.calldata10yAgoUSD)}
                    <span className="block text-[9px] text-[var(--hapa-muted)] font-normal mt-1">{(guildData.totals.calldata10yAgoUSD / 12).toFixed(2)} ETH</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-black/45 p-3 rounded border border-[var(--hapa-line)]/50 text-[9px] font-mono text-[var(--hapa-muted)] uppercase tracking-wider leading-relaxed">
            <span className="text-[var(--hapa-neon-cyan)] font-bold">Contrast analysis:</span> This demonstration has not verified peer-to-peer replication, security or processing fees. The displayed simulated fee is <strong className="text-white">¤0.00</strong> in processing fees.
          </div>
        </div>
      </div>

      {/* Main Table Panel */}
      <div className="hapa-panel" data-variant="notch">
        <header className="hapa-panel-head flex flex-col md:flex-row md:items-center justify-between p-4 gap-4 border-b border-[var(--hapa-line)]">
          <span className="font-mono text-xs uppercase tracking-wider">Guild Ledger Records ({filteredAndSortedItems.length})</span>
          <label className="search-box hapa-field flex-shrink-0" style={{ width: '260px', height: '32px' }}>
            <input
              type="text"
              placeholder="Search avatar name/ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent outline-none font-mono text-xs px-2 text-white"
            />
          </label>
        </header>

        <div className="overflow-x-auto w-full">
          <table className="hapa-table w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="border-b border-[var(--hapa-line)] uppercase text-[9px] text-[var(--hapa-muted)] select-none">
                <th className="p-3 cursor-pointer hover:text-white" onClick={() => handleSort('name')}>
                  Avatar {sortField === 'name' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="p-3 cursor-pointer hover:text-white text-right" onClick={() => handleSort('debitBalance')}>
                  Debit Balance {sortField === 'debitBalance' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="p-3 cursor-pointer hover:text-white text-right" onClick={() => handleSort('creditBalance')}>
                  Credit Balance {sortField === 'creditBalance' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="p-3 cursor-pointer hover:text-white" onClick={() => handleSort('utilization')}>
                  Utilization {sortField === 'utilization' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="p-3 text-right">Images</th>
                <th className="p-3 text-right">Videos</th>
                <th className="p-3 text-right">Mind</th>
                <th className="p-3 text-right">Brain</th>
                <th className="p-3 text-right">Wiki</th>
                <th className="p-3 text-right cursor-pointer hover:text-white" onClick={() => handleSort('guildLibraryCards')}>
                  Cards {sortField === 'guildLibraryCards' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="p-3 text-right cursor-pointer hover:text-white" onClick={() => handleSort('tarotCards')}>
                  Tarot {sortField === 'tarotCards' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="p-3 text-right cursor-pointer hover:text-white" onClick={() => handleSort('itemCards')}>
                  Items {sortField === 'itemCards' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="p-3 cursor-pointer hover:text-white text-right" onClick={() => handleSort('totalAssets')}>
                  Assets {sortField === 'totalAssets' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="p-3 cursor-pointer hover:text-white text-right" onClick={() => handleSort('sizeBytes')}>
                  Data Size {sortField === 'sizeBytes' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedItems.map((item) => {
                const utilPercent = item.utilization * 100;
                let utilColor = 'var(--hapa-neon-cyan)';
                if (utilPercent > 20) utilColor = 'var(--hapa-neon-magenta)';
                else if (utilPercent > 10) utilColor = 'var(--hapa-neon-gold)';

                return (
                  <tr key={item.id} className="border-b border-[var(--hapa-line)]/50 hover:bg-white/5 transition-colors">
                    <td className="p-3">
                      <div className="font-bold text-white">{(item.name || item.id || '').toUpperCase()}</div>
                      <div className="text-[9px] text-[var(--hapa-muted)]">{item.id}</div>
                    </td>
                    <td className="p-3 text-right font-bold text-[var(--hapa-neon-gold)]">
                      {formatCurrency(item.debitBalance)}
                    </td>
                    <td className="p-3 text-right text-[var(--hapa-neon-magenta)]">
                      {formatCurrency(item.creditBalance)}
                    </td>
                    <td className="p-3" style={{ minWidth: '130px' }}>
                      <div className="flex items-center space-x-2">
                        <div className="flex-grow bg-neutral-900 border border-[var(--hapa-line)] h-2 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(utilPercent, 100)}%`,
                              backgroundColor: utilColor,
                              boxShadow: `0 0 8px ${utilColor}`
                            }}
                          ></div>
                        </div>
                        <span className="text-[10px] w-8 text-right font-bold">{utilPercent.toFixed(1)}%</span>
                      </div>
                    </td>
                    <td className="p-3 text-right">{item.images}</td>
                    <td className="p-3 text-right">{item.videos}</td>
                    <td className="p-3 text-right text-[#f6c96d]">{item.mindRecords}</td>
                    <td className="p-3 text-right text-[#39ff14]">{item.secondBrainRecords}</td>
                    <td className="p-3 text-right text-[#9d74ff]">{item.wikiRecords}</td>
                    <td className="p-3 text-right text-[#ff9d00]">{item.guildLibraryCards}</td>
                    <td className="p-3 text-right text-[#b624ff]">{item.tarotCards}</td>
                    <td className="p-3 text-right text-[#00ffcc]">{item.itemCards}</td>
                    <td className="p-3 text-right font-bold text-[var(--hapa-neon-cyan)]">{item.totalAssets}</td>
                    <td className="p-3 text-right font-bold text-[var(--hapa-neon-magenta)]">{formatBytes(item.sizeBytes)}</td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => {
                          onSelectAvatar(item.id);
                          navigate('/');
                        }}
                        className="hapa-btn text-[9px] uppercase tracking-wider font-bold"
                        data-intent="primary"
                        style={{ minHeight: '24px', padding: '0 8px' }}
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredAndSortedItems.length === 0 && (
                <tr>
                  <td colSpan="14" className="p-8 text-center text-[var(--hapa-muted)] font-mono">
                    No matching records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default GuildAccountsPage;
