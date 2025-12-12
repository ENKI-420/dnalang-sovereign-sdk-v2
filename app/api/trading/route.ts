import { NextResponse } from 'next/server';

// ============================================================================
// QUANTUMCOIN TRADING API
// Real multi-user trading endpoints
// ============================================================================

// In-memory state (use Redis/PostgreSQL in production)
const tradingState = {
  portfolios: new Map<string, Portfolio>(),
  orders: new Map<string, Order>(),
  trades: [] as Trade[],
  priceHistory: [] as PricePoint[],
  currentPrice: 12.47,
  price24hAgo: 12.47,
  high24h: 12.47,
  low24h: 12.47,
  volume24h: 0,
  volumeQC24h: 0,
  circulatingSupply: 100000,
  totalSupply: 1000000,
};

interface Portfolio {
  userId: string;
  balances: {
    qc: number;
    qbytes: number;
    usd: number;
  };
  lockedBalances: {
    qc: number;
    usd: number;
  };
}

interface Order {
  id: string;
  userId: string;
  type: 'buy' | 'sell';
  orderType: 'market' | 'limit';
  price: number;
  amount: number;
  filled: number;
  status: 'pending' | 'partial' | 'filled' | 'cancelled';
  createdAt: number;
  updatedAt: number;
}

interface Trade {
  id: string;
  buyOrderId: string;
  sellOrderId: string;
  buyerId: string;
  sellerId: string;
  price: number;
  amount: number;
  total: number;
  fee: number;
  timestamp: number;
}

interface PricePoint {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

const TRADING_FEE = 0.002; // 0.2%
const QBYTE_TO_QC_RATE = 0.1;

// Initialize trading state
function initializeTrading() {
  if (tradingState.priceHistory.length === 0) {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    
    for (let i = 30; i >= 0; i--) {
      const timestamp = now - i * day;
      const basePrice = 12.47 * (1 + (30 - i) * 0.01);
      const volatility = 0.05;
      
      const open = basePrice * (1 + (Math.random() - 0.5) * volatility);
      const close = basePrice * (1 + (Math.random() - 0.5) * volatility);
      
      tradingState.priceHistory.push({
        timestamp,
        open,
        high: Math.max(open, close) * (1 + Math.random() * volatility * 0.5),
        low: Math.min(open, close) * (1 - Math.random() * volatility * 0.5),
        close,
        volume: 50000 + Math.random() * 100000,
      });
    }
    
    tradingState.currentPrice = tradingState.priceHistory[tradingState.priceHistory.length - 1].close;
    tradingState.price24hAgo = tradingState.currentPrice * 0.98;
  }
}

// Simulate price movement
function updatePrice() {
  const volatility = 0.002;
  const trend = 0.0001;
  const change = (Math.random() - 0.5 + trend) * volatility;
  tradingState.currentPrice = Math.max(0.01, tradingState.currentPrice * (1 + change));
  
  if (tradingState.currentPrice > tradingState.high24h) {
    tradingState.high24h = tradingState.currentPrice;
  }
  if (tradingState.currentPrice < tradingState.low24h) {
    tradingState.low24h = tradingState.currentPrice;
  }
}

// GET - Retrieve trading data
export async function GET(request: Request) {
  initializeTrading();
  updatePrice();

  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  const userId = searchParams.get('userId');

  switch (action) {
    case 'market':
      const change24h = tradingState.currentPrice - tradingState.price24hAgo;
      const changePercent24h = (change24h / tradingState.price24hAgo) * 100;
      
      return NextResponse.json({
        success: true,
        market: {
          price: tradingState.currentPrice,
          change24h,
          changePercent24h,
          high24h: tradingState.high24h,
          low24h: tradingState.low24h,
          volume24h: tradingState.volume24h,
          volumeQC24h: tradingState.volumeQC24h,
          marketCap: tradingState.currentPrice * tradingState.circulatingSupply,
          circulatingSupply: tradingState.circulatingSupply,
          totalSupply: tradingState.totalSupply,
        },
      });

    case 'portfolio':
      if (!userId) {
        return NextResponse.json({ success: false, error: 'userId required' }, { status: 400 });
      }
      let portfolio = tradingState.portfolios.get(userId);
      if (!portfolio) {
        portfolio = {
          userId,
          balances: { qc: 0, qbytes: 0, usd: 10000 },
          lockedBalances: { qc: 0, usd: 0 },
        };
        tradingState.portfolios.set(userId, portfolio);
      }
      return NextResponse.json({ success: true, portfolio });

    case 'orders':
      const orders = userId
        ? Array.from(tradingState.orders.values()).filter(o => o.userId === userId)
        : Array.from(tradingState.orders.values()).slice(-50);
      return NextResponse.json({ success: true, orders });

    case 'trades':
      const trades = userId
        ? tradingState.trades.filter(t => t.buyerId === userId || t.sellerId === userId).slice(-50)
        : tradingState.trades.slice(-50);
      return NextResponse.json({ success: true, trades });

    case 'orderbook':
      const pendingOrders = Array.from(tradingState.orders.values())
        .filter(o => o.status === 'pending' || o.status === 'partial');
      
      const bids: any[] = [];
      const asks: any[] = [];
      
      const bidMap = new Map<number, { amount: number; count: number }>();
      const askMap = new Map<number, { amount: number; count: number }>();
      
      for (const order of pendingOrders) {
        const priceKey = Math.floor(order.price * 100) / 100;
        const map = order.type === 'buy' ? bidMap : askMap;
        const existing = map.get(priceKey) || { amount: 0, count: 0 };
        map.set(priceKey, {
          amount: existing.amount + (order.amount - order.filled),
          count: existing.count + 1,
        });
      }
      
      for (const [price, data] of bidMap) {
        bids.push({ price, amount: data.amount, total: price * data.amount, orderCount: data.count });
      }
      for (const [price, data] of askMap) {
        asks.push({ price, amount: data.amount, total: price * data.amount, orderCount: data.count });
      }
      
      bids.sort((a, b) => b.price - a.price);
      asks.sort((a, b) => a.price - b.price);
      
      const bestBid = bids[0]?.price || 0;
      const bestAsk = asks[0]?.price || Infinity;
      
      return NextResponse.json({
        success: true,
        orderbook: {
          bids: bids.slice(0, 20),
          asks: asks.slice(0, 20),
          spread: bestAsk - bestBid,
          spreadPercent: bestBid > 0 ? ((bestAsk - bestBid) / bestBid) * 100 : 0,
        },
      });

    case 'history':
      const period = searchParams.get('period') || '1d';
      const periodMs: Record<string, number> = {
        '1h': 60 * 60 * 1000,
        '1d': 24 * 60 * 60 * 1000,
        '1w': 7 * 24 * 60 * 60 * 1000,
        '1m': 30 * 24 * 60 * 60 * 1000,
      };
      const cutoff = Date.now() - (periodMs[period] || periodMs['1d']);
      return NextResponse.json({
        success: true,
        history: tradingState.priceHistory.filter(p => p.timestamp >= cutoff),
      });

    default:
      return NextResponse.json({
        success: true,
        overview: {
          price: tradingState.currentPrice,
          totalOrders: tradingState.orders.size,
          totalTrades: tradingState.trades.length,
          activeUsers: tradingState.portfolios.size,
        },
      });
  }
}

// POST - Place order or execute action
export async function POST(request: Request) {
  initializeTrading();

  try {
    const body = await request.json();
    const { action, userId } = body;

    if (!userId) {
      return NextResponse.json({ success: false, error: 'userId required' }, { status: 400 });
    }

    // Get or create portfolio
    let portfolio = tradingState.portfolios.get(userId);
    if (!portfolio) {
      portfolio = {
        userId,
        balances: { qc: 0, qbytes: 0, usd: 10000 },
        lockedBalances: { qc: 0, usd: 0 },
      };
      tradingState.portfolios.set(userId, portfolio);
    }

    switch (action) {
      case 'place_order': {
        const { type, orderType, amount, price } = body;
        
        if (!type || !amount || amount <= 0) {
          return NextResponse.json({ success: false, error: 'Invalid order parameters' }, { status: 400 });
        }

        const orderPrice = price || tradingState.currentPrice;
        
        // Check balances
        if (type === 'buy') {
          const required = amount * orderPrice;
          const available = portfolio.balances.usd - portfolio.lockedBalances.usd;
          if (required > available) {
            return NextResponse.json({ success: false, error: 'Insufficient USD balance' }, { status: 400 });
          }
          portfolio.lockedBalances.usd += required;
        } else {
          const available = portfolio.balances.qc - portfolio.lockedBalances.qc;
          if (amount > available) {
            return NextResponse.json({ success: false, error: 'Insufficient QC balance' }, { status: 400 });
          }
          portfolio.lockedBalances.qc += amount;
        }

        const order: Order = {
          id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          userId,
          type,
          orderType: orderType || 'limit',
          price: orderPrice,
          amount,
          filled: 0,
          status: 'pending',
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        tradingState.orders.set(order.id, order);

        // Try to match
        matchOrders(order);

        return NextResponse.json({ success: true, order });
      }

      case 'cancel_order': {
        const { orderId } = body;
        const order = tradingState.orders.get(orderId);
        
        if (!order || order.userId !== userId) {
          return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
        }
        if (order.status === 'filled') {
          return NextResponse.json({ success: false, error: 'Order already filled' }, { status: 400 });
        }

        const remaining = order.amount - order.filled;
        if (order.type === 'buy') {
          portfolio.lockedBalances.usd -= remaining * order.price;
        } else {
          portfolio.lockedBalances.qc -= remaining;
        }

        order.status = 'cancelled';
        order.updatedAt = Date.now();

        return NextResponse.json({ success: true, order });
      }

      case 'convert_qbytes': {
        const { qbytes } = body;
        
        if (!qbytes || qbytes <= 0 || qbytes > portfolio.balances.qbytes) {
          return NextResponse.json({ success: false, error: 'Invalid QBytes amount' }, { status: 400 });
        }

        const qc = qbytes * QBYTE_TO_QC_RATE;
        portfolio.balances.qbytes -= qbytes;
        portfolio.balances.qc += qc;
        tradingState.circulatingSupply += qc;

        return NextResponse.json({ 
          success: true, 
          converted: { qbytes, qc },
          newBalance: portfolio.balances,
        });
      }

      case 'deposit': {
        const { currency, amount: depositAmount } = body;
        
        if (!currency || !depositAmount || depositAmount <= 0) {
          return NextResponse.json({ success: false, error: 'Invalid deposit parameters' }, { status: 400 });
        }

        if (currency === 'qc') portfolio.balances.qc += depositAmount;
        else if (currency === 'usd') portfolio.balances.usd += depositAmount;
        else if (currency === 'qbytes') portfolio.balances.qbytes += depositAmount;

        return NextResponse.json({ success: true, balance: portfolio.balances });
      }

      default:
        return NextResponse.json({ success: false, error: 'Unknown action' }, { status: 400 });
    }

  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}

// Match orders in the order book
function matchOrders(newOrder: Order) {
  const oppositeOrders = Array.from(tradingState.orders.values())
    .filter(o => {
      if (o.id === newOrder.id) return false;
      if (o.status !== 'pending' && o.status !== 'partial') return false;
      if (o.type === newOrder.type) return false;
      
      if (newOrder.type === 'buy') {
        return o.price <= newOrder.price;
      } else {
        return o.price >= newOrder.price;
      }
    })
    .sort((a, b) => newOrder.type === 'buy' ? a.price - b.price : b.price - a.price);

  for (const matchOrder of oppositeOrders) {
    if (newOrder.status === 'filled') break;

    const newRemaining = newOrder.amount - newOrder.filled;
    const matchRemaining = matchOrder.amount - matchOrder.filled;
    const tradeAmount = Math.min(newRemaining, matchRemaining);
    const tradePrice = matchOrder.price;

    if (tradeAmount <= 0) continue;

    executeTrade(newOrder, matchOrder, tradeAmount, tradePrice);
  }
}

function executeTrade(order1: Order, order2: Order, amount: number, price: number) {
  const [buyer, seller] = order1.type === 'buy' ? [order1, order2] : [order2, order1];
  const total = amount * price;
  const fee = total * TRADING_FEE;

  const trade: Trade = {
    id: `trade_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    buyOrderId: buyer.id,
    sellOrderId: seller.id,
    buyerId: buyer.userId,
    sellerId: seller.userId,
    price,
    amount,
    total,
    fee,
    timestamp: Date.now(),
  };

  tradingState.trades.push(trade);

  // Update portfolios
  const buyerPortfolio = tradingState.portfolios.get(buyer.userId)!;
  const sellerPortfolio = tradingState.portfolios.get(seller.userId)!;

  buyerPortfolio.balances.usd -= (total + fee);
  buyerPortfolio.lockedBalances.usd -= total;
  buyerPortfolio.balances.qc += amount;

  sellerPortfolio.balances.qc -= amount;
  sellerPortfolio.lockedBalances.qc -= amount;
  sellerPortfolio.balances.usd += (total - fee);

  // Update orders
  buyer.filled += amount;
  seller.filled += amount;
  buyer.updatedAt = Date.now();
  seller.updatedAt = Date.now();

  if (buyer.filled >= buyer.amount) buyer.status = 'filled';
  else buyer.status = 'partial';

  if (seller.filled >= seller.amount) seller.status = 'filled';
  else seller.status = 'partial';

  // Update market data
  tradingState.currentPrice = price;
  tradingState.volume24h += total;
  tradingState.volumeQC24h += amount;
}
