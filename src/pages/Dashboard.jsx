import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom'; 
import { 
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, 
  LineChart, Line, XAxis, YAxis, CartesianGrid, LabelList
} from 'recharts';

import Card from '../components/Card/Card.jsx';
import TransactionList from '../components/TransactionList';

// Helper to format currency
const formatCurrency = (amount) => {
  const formatted = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
  return `¤${formatted}`;
};

// Colors for the Pie Chart slices (Hapa Neon accents)
const PIE_COLORS = ['#00f3ff', '#ff00ff', '#f6c96d', '#39ff14', '#9d74ff', '#4facfe', '#ff6d9a'];

// Mock Monthly Time Series Spending Data
const generateMonthlyTimeSeriesData = (transactions = []) => {
  const data = [];
  const today = new Date();
  // Generate for 13 months back to ensure T12M has 12 full previous months
  for (let i = 12; i >= 0; i--) { 
    const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
    // Use a stable format, display formatting happens later
    const monthStr = date.toISOString().slice(0, 7); // YYYY-MM
    const card1Spend = transactions.filter(t => t.cardId === 1).filter(t => t.date.startsWith(monthStr)).reduce((sum, t) => sum + t.amount, 0);
    const card2Spend = transactions.filter(t => t.cardId === 2).filter(t => t.date.startsWith(monthStr)).reduce((sum, t) => sum + t.amount, 0);
    const card3Spend = transactions.filter(t => t.cardId === 3).filter(t => t.date.startsWith(monthStr)).reduce((sum, t) => sum + t.amount, 0);
    data.push({
      month: monthStr, 
      card1: card1Spend,
      card2: card2Spend,
      card3: card3Spend,
      total: card1Spend + card2Spend + card3Spend,
    });
  }
  return data;
};
// Unused static variables removed

// Mock Daily Time Series Spending Data (Last ~65 Days)
const generateDailyTimeSeriesData = (transactions = []) => {
  const data = [];
  const today = new Date();
  for (let i = 65; i >= 0; i--) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    const dateStr = date.toISOString().slice(0, 10); // YYYY-MM-DD
    const card1Spend = transactions.filter(t => t.cardId === 1).filter(t => t.date === dateStr).reduce((sum, t) => sum + t.amount, 0);
    const card2Spend = transactions.filter(t => t.cardId === 2).filter(t => t.date === dateStr).reduce((sum, t) => sum + t.amount, 0);
    const card3Spend = transactions.filter(t => t.cardId === 3).filter(t => t.date === dateStr).reduce((sum, t) => sum + t.amount, 0);
    data.push({
      dateStr: dateStr,
      card1: card1Spend,
      card2: card2Spend,
      card3: card3Spend,
      total: card1Spend + card2Spend + card3Spend,
    });
  }
  return data;
};
// Unused static variables removed

// Card colors for Line Chart
const LINE_COLORS = { card1: '#8884d8', card2: '#82ca9d', card3: '#ffc658', total: '#ff7300' }; 

const monthlyGoal = 1500; // Example goal

function Dashboard({ cards, transactions, filterCardId = null }) { 
  // State to manage which transaction is expanded
  const [expandedTransactionId, setExpandedTransactionId] = useState(null);
  // State for line chart timeframe
  const [timeframe, setTimeframe] = useState('TM'); // TM, LM, LQ, T12M
  // State for budget category filtering
  const [selectedBudgetCategory, setSelectedBudgetCategory] = useState(null);
  // Function to toggle transaction expansion
  const toggleTransaction = (id) => {
    setExpandedTransactionId(prevId => (prevId === id ? null : id));
  };

  // Helper to get date boundaries for timeframes
  const getTimeframeBoundaries = (timeframe) => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth(); // 0-indexed
    const currentDate = today.getDate();

    let startDate, endDate;

    switch (timeframe) {
      case 'TM': 
        startDate = new Date(currentYear, currentMonth, 1);
        endDate = today; // Up to today
        break;
      case 'LM':
        startDate = new Date(currentYear, currentMonth - 1, 1);
        endDate = new Date(currentYear, currentMonth, 0); // Last day of last month
        break;
      case 'LQ':
        startDate = new Date(currentYear, currentMonth - 3, 1);
        endDate = new Date(currentYear, currentMonth, 0); // Use transactions up to end of last month
        break;
      case 'T12M':
      default:
        startDate = new Date(currentYear, currentMonth - 12, 1);
        endDate = new Date(currentYear, currentMonth, 0); // Use transactions up to end of last month
        break;
    }

    // Return dates adjusted for timezone comparison (using ISO strings ensures consistency)
    // Ensure end date includes the entire day
    endDate.setHours(23, 59, 59, 999);
  
    return {
      startStr: startDate.toISOString().slice(0, 10),
      endStr: endDate.toISOString().slice(0, 10),
    };
  };

  // --- Filter transactions by card ID *first* if filterCardId is provided --- START ---
  const baseTransactions = useMemo(() => {
    if (filterCardId !== null) {
      return (transactions || []).filter(t => t.cardId === filterCardId);
    }
    // Filter to only transactions that belong to the active avatar's cards
    const cardIds = new Set(cards.map(c => c.id));
    return (transactions || []).filter(t => cardIds.has(t.cardId));
  }, [filterCardId, cards, transactions]);
  // --- Filter transactions by card ID *first* if filterCardId is provided --- END ---

  // --- Dynamic Data Calculation based on Timeframe (using baseTransactions) --- 

  // 1. Filter transactions based on the selected timeframe
  const timeFilteredTransactions = useMemo(() => {
    const { startStr, endStr } = getTimeframeBoundaries(timeframe);
    // Filter base (potentially card-filtered) transactions by date
    return baseTransactions.filter(t => {
      const transactionDate = t.date; // Already YYYY-MM-DD
      return transactionDate >= startStr && transactionDate <= endStr;
    });
  }, [timeframe, baseTransactions]); // Depend on baseTransactions

  // 2. Calculate budget data for Pie Chart from filtered transactions
  const budgetDataForPeriod = useMemo(() => {
    const categoryTotals = timeFilteredTransactions.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

    return Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value }))
      .filter(item => item.value > 0); // Only show categories with spending in the period

  }, [timeFilteredTransactions]);

  // 3. Calculate total spending for the summary text from filtered transactions
  const totalSpendingForPeriod = useMemo(() => {
    return timeFilteredTransactions.reduce((sum, t) => sum + t.amount, 0);
  }, [timeFilteredTransactions]);

  // Filter transactions for the selected budget category
  const filteredBudgetTransactions = selectedBudgetCategory
    ? timeFilteredTransactions.filter(t => t.category === selectedBudgetCategory)
    : timeFilteredTransactions; // If no category selected, use time-filtered list

  // Find card details for legend - simple lookup assuming IDs match keys
  const cardDetails = useMemo(() => {
    if (!cards) return {};
    return cards.reduce((acc, card) => {
      acc[card.id] = card; // Assuming card has an 'id'
      return acc;
    }, {});
  }, [cards]);

  // Helper function to get a readable label for the timeframe
  const timeframeLabel = (tf) => {
    switch (tf) {
      case 'TM': return 'This Month';
      case 'LM': return 'Last Month';
      case 'LQ': return 'Last Quarter';
      case 'T12M': return 'Last 12 Months';
      default: return '';
    }
  };

  // Helper to generate monthly aggregate spending data
  const generateMonthlyTimeSeriesData = (transactions) => {
    const monthlyData = {}; // Use object for easier aggregation: { 'YYYY-MM': amount }
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
    twelveMonthsAgo.setDate(1); // Start from the beginning of that month
    const twelveMonthsAgoStr = twelveMonthsAgo.toISOString().slice(0, 7); // YYYY-MM

    transactions.forEach(t => {
      const monthKey = t.date.slice(0, 7); // YYYY-MM
      // Only include data from the last 12 months for this calculation
      if (monthKey >= twelveMonthsAgoStr) {
          monthlyData[monthKey] = (monthlyData[monthKey] || 0) + t.amount;
      }
    });

    // Convert to array and sort for the chart
    return Object.entries(monthlyData)
      .map(([dateStr, amount]) => ({ dateStr, amount }))
      .sort((a, b) => a.dateStr.localeCompare(b.dateStr));
  };

  // Helper to generate daily aggregate spending data for the current/last month
  const generateDailyTimeSeriesData = (transactions) => {
    const dailyData = {}; // { 'YYYY-MM-DD': amount }
    const relevantTransactions = transactions.filter(t => {
        // Filter for roughly the last 60 days to cover TM and LM easily
        const date = new Date(t.date);
        const sixtyDaysAgo = new Date();
        sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
        return date >= sixtyDaysAgo;
    });

    relevantTransactions.forEach(t => {
      dailyData[t.date] = (dailyData[t.date] || 0) + t.amount;
    });

    // Convert to array and sort
    return Object.entries(dailyData)
      .map(([dateStr, amount]) => ({ dateStr, amount }))
      .sort((a, b) => a.dateStr.localeCompare(b.dateStr));
  };

  // Generate time series data using only the base transactions (already filtered by card if applicable)
  const monthlyTimeSeriesDataForCard = useMemo(() => generateMonthlyTimeSeriesData(baseTransactions), [baseTransactions]);
  const dailyTimeSeriesDataForCard = useMemo(() => generateDailyTimeSeriesData(baseTransactions), [baseTransactions]);

  // Process time series data based on selected timeframe
  const getChartData = () => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth(); // 0-indexed

    switch (timeframe) {
      case 'TM': {
        const firstDayOfMonth = new Date(currentYear, currentMonth, 1).toISOString().slice(0, 10);
        // Use data generated for the specific card (or all if no filter)
        return dailyTimeSeriesDataForCard.filter(d => d.dateStr >= firstDayOfMonth);
      }
      case 'LM': {
        const firstDayLastMonth = new Date(currentYear, currentMonth - 1, 1);
        const lastDayLastMonth = new Date(currentYear, currentMonth, 0); // Day 0 of current month is last day of previous
        const startStr = firstDayLastMonth.toISOString().slice(0, 10);
        const endStr = lastDayLastMonth.toISOString().slice(0, 10);
        // Use data generated for the specific card (or all if no filter)
        return dailyTimeSeriesDataForCard.filter(d => d.dateStr >= startStr && d.dateStr <= endStr);
      }
      case 'LQ': {
        // Last 3 full months (monthly data)
        const firstMonthOfQuarter = new Date(currentYear, currentMonth - 3, 1).toISOString().slice(0, 7); // YYYY-MM
        const lastMonthOfQuarter = new Date(currentYear, currentMonth - 1, 1).toISOString().slice(0, 7); // YYYY-MM
        // Use data generated for the specific card (or all if no filter)
        return monthlyTimeSeriesDataForCard.filter(m => m.dateStr >= firstMonthOfQuarter && m.dateStr <= lastMonthOfQuarter);
      }
      case 'T12M':
      default:
        // Last 12 full months (monthly data)
        const firstMonthT12M = new Date(currentYear, currentMonth - 12, 1).toISOString().slice(0, 7); // YYYY-MM
        const lastMonthT12M = new Date(currentYear, currentMonth - 1, 1).toISOString().slice(0, 7); // YYYY-MM
        // Use data generated for the specific card (or all if no filter)
        return monthlyTimeSeriesDataForCard.filter(m => m.dateStr >= firstMonthT12M && m.dateStr <= lastMonthT12M);
    }
  };

  const chartData = getChartData();
  const isDailyView = timeframe === 'TM' || timeframe === 'LM';

  return (
    <div className="space-y-8"> {/* Main container div */} 
      {/* Top Cards - Only show if NOT on Card Detail Page */} 
      {!filterCardId && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 justify-items-center">
          {cards.map((card) => (
            <Link key={card.id} to={`/card/${card.id}`} className="block">
              <Card cardData={card} />
            </Link>
          ))}
          {cards.length > 3 && (
             <div className="hapa-panel flex items-center justify-center p-4" data-variant="resting" style={{ width: '320px', height: '190px' }}>
                <Link to="/" className="hapa-btn text-xs font-bold uppercase tracking-wider" data-intent="primary">View All Cards</Link>
            </div>
          )}
        </div>
      )}

      {/* Timeframe Selection - Segmented control */} 
      <div className="flex justify-between items-center border-b border-[var(--hapa-line)] pb-4 mb-4">
        <h2 className="text-xl font-bold uppercase tracking-wider text-[var(--hapa-neon-cyan)] font-mono">OPERATOR CONSOLE</h2>
        <div className="hapa-segmented" role="radiogroup" aria-label="Spending Period">
          {['TM', 'LM', 'LQ', 'T12M'].map((tf) => (
            <button
              key={tf}
              role="radio"
              aria-checked={timeframe === tf}
              onClick={() => setTimeframe(tf)}
            >
              {tf === 'TM' ? 'This Month' : tf === 'LM' ? 'Last Month' : tf === 'LQ' ? 'Last Quarter' : 'Last 12 Months'}
            </button>
          ))}
        </div>
      </div>

      {/* Charts Row - Stacked on mobile, side-by-side on desktop */} 
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Budget Pie Chart - 2/5 width on desktop */} 
        <div className="col-span-1 lg:col-span-2 bg-transparent hapa-panel" data-variant="notch">
          <header className="hapa-panel-head">
            <h4>Budget Breakdown</h4>
          </header>
          <div className="p-4 lg:p-6">
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--hapa-muted)] mb-4">
              Total Spent ({timeframeLabel(timeframe)}): <span className="text-[var(--hapa-neon-cyan)] font-bold">{formatCurrency(totalSpendingForPeriod)}</span>
            </p>
            <ResponsiveContainer width="100%" height={320}>
              <PieChart margin={{ top: 10, right: 10, bottom: 20, left: 10 }}>
                <Pie
                  data={budgetDataForPeriod}
                  cx="50%"
                  cy="45%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  onClick={(data) => setSelectedBudgetCategory(data.name)} // Set category on click
                  className="cursor-pointer"
                >
                  {budgetDataForPeriod.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                   {/* External Labels styled as monospace */} 
                   <LabelList
                      dataKey="name"
                      position="outside"
                      offset={12}
                      formatter={(value) => value.toUpperCase()}
                      className="font-mono text-[9px] fill-[var(--hapa-ink)]"
                    />
                </Pie>
                <Tooltip 
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{ backgroundColor: 'var(--hapa-panel)', borderColor: 'var(--hapa-line)', borderRadius: '8px', color: 'var(--hapa-ink)', fontFamily: 'var(--hapa-mono)', fontSize: '11px' }}
                />
                 <Legend
                   align="center"
                   verticalAlign="bottom"
                   iconType="circle"
                   wrapperStyle={{ paddingTop: '15px', fontSize: '9px', fontFamily: 'var(--hapa-mono)' }}
                   formatter={(value, entry) => (
                      <span className="text-[var(--hapa-muted)]">{value.toUpperCase()} ({formatCurrency(entry.payload.value)})</span>
                    )}
                  />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Spending Timeline Chart - 3/5 width on desktop */} 
        <div className="col-span-1 lg:col-span-3 bg-transparent hapa-panel" data-variant="notch">
          <header className="hapa-panel-head">
            <h4>Spending Over Time</h4>
          </header>
          <div className="p-4 lg:p-6">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart
                data={getChartData()}
                margin={{ top: 15, right: 30, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--hapa-line)"/>
                <XAxis
                  dataKey="dateStr"
                  tick={{ fontSize: 9, fill: 'var(--hapa-muted)', fontFamily: 'var(--hapa-mono)' }}
                  tickFormatter={(tick) => {
                     if (timeframe === 'TM' || timeframe === 'LM') return tick.slice(5); // MM-DD
                     return tick.slice(0, 7); // YYYY-MM
                  }}
                  angle={-30}
                  textAnchor="end"
                  height={50}
                  interval="preserveStartEnd"
                />
                <YAxis 
                  tick={{ fontSize: 9, fill: 'var(--hapa-muted)', fontFamily: 'var(--hapa-mono)' }} 
                  tickFormatter={(value) => formatCurrency(value)} 
                  width={65} 
                />
                <Tooltip 
                  formatter={(value) => formatCurrency(value)} 
                  labelFormatter={(label) => `Date: ${label}`}
                  contentStyle={{ backgroundColor: 'var(--hapa-panel)', borderColor: 'var(--hapa-line)', borderRadius: '8px', color: 'var(--hapa-ink)', fontFamily: 'var(--hapa-mono)', fontSize: '11px' }}
                />
                <Legend 
                  verticalAlign="top" 
                  height={30}
                  wrapperStyle={{ fontSize: '10px', fontFamily: 'var(--hapa-mono)' }}
                  formatter={(value) => value.toUpperCase()}
                />
                <Line 
                  type="monotone" 
                  dataKey="amount" 
                  name="Spending" 
                  stroke="var(--hapa-neon-cyan)" 
                  strokeWidth={2} 
                  dot={{ r: 3, fill: 'var(--hapa-neon-cyan)', strokeWidth: 0 }} 
                  activeDot={{ r: 5, fill: 'var(--hapa-neon-magenta)' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Conditionally render TransactionList ONLY IF NOT FILTERING BY CARD ID */} 
      {!filterCardId && (
        <div className="mt-8">
          {/* Add a header and clear button if a category is selected */} 
          {selectedBudgetCategory && (
            <div className="flex justify-between items-center mb-4 border-b border-[var(--hapa-line)] pb-2">
              <h3 className="text-sm font-bold uppercase tracking-widest text-[var(--hapa-neon-gold)] font-mono">
                FILTERED BY: {selectedBudgetCategory.toUpperCase()}
              </h3>
              <button 
                onClick={() => setSelectedBudgetCategory(null)}
                className="hapa-btn text-xs uppercase tracking-wider font-bold"
                data-intent="ghost"
                style={{ minHeight: '28px', padding: '0 10px' }}
              >
                Clear Filter
              </button>
            </div>
          )}
          <TransactionList 
            transactions={filteredBudgetTransactions} 
            title={selectedBudgetCategory ? "Filtered Transactions" : "All Recent Transactions"}
          />
        </div>
      )}
    </div>
  );
}

export default Dashboard;
