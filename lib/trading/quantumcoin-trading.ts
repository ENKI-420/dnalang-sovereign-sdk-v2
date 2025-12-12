/**
 * QUANTUMCOIN TRADING PLATFORM
 * dna::}{::lang Platform v2.0
 * 
 * Decentralized trading for QuantumCoin (QC):
 * - Order book management
 * - Trade execution
 * - Price discovery
 * - Portfolio management
 * - Market data streaming
 */

import { getMiningEngine, QByte } from '../mining/qbyte-mining';

// ============================================================================
// TYPES
// ============================================================================

export interface Order {
  id: string;
  userId: string;
  type: 'buy' | 'sell';
  orderType: 'market' | 'limit' | 'stop';
  price: number;
  amount: number;
  filled: number;
  status: 'pending' | 'partial' | 'filled' | 'cancelled';
  createdAt: number;
  updatedAt: number;
  expiresAt?: number;
}

export interface Trade {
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

export interface Portfolio {
  userId: string;
  balances: {
    qc: number;      // QuantumCoin
    qbytes: number;  // QBytes (can convert to QC)
    usd: number;     // USD equivalent
  };
  lockedBalances: {
    qc: number;
    usd: number;
  };
  positions: Position[];
  pnl: {
    realized: number;
    unrealized: number;
  };
}

export interface Position {
  id: string;
  entryPrice: number;
  amount: number;
  currentPrice: number;
  pnl: number;
  pnlPercent: number;
  openedAt: number;
}

export interface MarketData {
  price: number;
  change24h: number;
  changePercent24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  volumeQC24h: number;
  marketCap: number;
  circulatingSupply: number;
  totalSupply: number;
}

export interface PricePoint {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface OrderBook {
  bids: OrderBookEntry[];
  asks: OrderBookEntry[];
  spread: number;
  spreadPercent: number;
}

export interface OrderBookEntry {
  price: number;
  amount: number;
  total: number;
  orderCount: number;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const TRADING_CONSTANTS = {
  INITIAL_PRICE: 12.47,
  MIN_ORDER_SIZE: 0.001,
  MAX_ORDER_SIZE: 10000,
  MAKER_FEE: 0.001,    // 0.1%
  TAKER_FEE: 0.002,    // 0.2%
  QBYTE_TO_QC_RATE: 0.1, // 10 QBytes = 1 QC
  PRICE_DECIMALS: 4,
  AMOUNT_DECIMALS: 8,
  ORDER_EXPIRY_DEFAULT: 7 * 24 * 60 * 60 * 1000, // 7 days
};

// ============================================================================
// TRADING ENGINE
// ============================================================================

export class TradingEngine {
  private orders: Map<string, Order> = new Map();
  private trades: Trade[] = [];
  private portfolios: Map<string, Portfolio> = new Map();
  private priceHistory: PricePoint[] = [];
  private listeners: Set<(event: TradingEvent) => void> = new Set();

  private currentPrice = TRADING_CONSTANTS.INITIAL_PRICE;
  private price24hAgo = TRADING_CONSTANTS.INITIAL_PRICE;
  private high24h = TRADING_CONSTANTS.INITIAL_PRICE;
  private low24h = TRADING_CONSTANTS.INITIAL_PRICE;
  private volume24h = 0;
  private volumeQC24h = 0;
  private totalSupply = 1000000;
  private circulatingSupply = 100000;

  constructor() {
    this.initializePriceHistory();
    this.startPriceSimulation();
  }

  // -------------------------------------------------------------------------
  // Initialization
  // -------------------------------------------------------------------------

  private initializePriceHistory(): void {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    
    // Generate 30 days of historical data
    for (let i = 30; i >= 0; i--) {
      const timestamp = now - i * day;
      const basePrice = TRADING_CONSTANTS.INITIAL_PRICE * (1 + (30 - i) * 0.01);
      const volatility = 0.05;
      
      const open = basePrice * (1 + (Math.random() - 0.5) * volatility);
      const close = basePrice * (1 + (Math.random() - 0.5) * volatility);
      const high = Math.max(open, close) * (1 + Math.random() * volatility * 0.5);
      const low = Math.min(open, close) * (1 - Math.random() * volatility * 0.5);
      const volume = 50000 + Math.random() * 100000;
      
      this.priceHistory.push({
        timestamp,
        open,
        high,
        low,
        close,
        volume,
      });
    }
    
    // Set current price to last close
    if (this.priceHistory.length > 0) {
      this.currentPrice = this.priceHistory[this.priceHistory.length - 1].close;
    }
  }

  private startPriceSimulation(): void {
    // Simulate price movements every 5 seconds
    setInterval(() => {
      const volatility = 0.002;
      const trend = 0.0001; // Slight upward bias
      
      const change = (Math.random() - 0.5 + trend) * volatility;
      this.currentPrice = Math.max(0.01, this.currentPrice * (1 + change));
      
      // Update 24h metrics
      if (this.currentPrice > this.high24h) this.high24h = this.currentPrice;
      if (this.currentPrice < this.low24h) this.low24h = this.currentPrice;
      
      this.emit({ type: 'price_update', data: this.getMarketData() });
    }, 5000);
    
    // Update 24h reference price hourly
    setInterval(() => {
      if (this.priceHistory.length > 24) {
        this.price24hAgo = this.priceHistory[this.priceHistory.length - 24].close;
      }
      this.high24h = this.currentPrice;
      this.low24h = this.currentPrice;
      this.volume24h = 0;
      this.volumeQC24h = 0;
    }, 60 * 60 * 1000);
  }

  // -------------------------------------------------------------------------
  // Portfolio Management
  // -------------------------------------------------------------------------

  /**
   * Get or create user portfolio
   */
  getPortfolio(userId: string): Portfolio {
    if (!this.portfolios.has(userId)) {
      const portfolio: Portfolio = {
        userId,
        balances: {
          qc: 0,
          qbytes: 0,
          usd: 10000, // Starting balance for testing
        },
        lockedBalances: {
          qc: 0,
          usd: 0,
        },
        positions: [],
        pnl: {
          realized: 0,
          unrealized: 0,
        },
      };
      this.portfolios.set(userId, portfolio);
    }
    return this.portfolios.get(userId)!;
  }

  /**
   * Deposit funds
   */
  deposit(userId: string, currency: 'qc' | 'usd', amount: number): boolean {
    if (amount <= 0) return false;
    
    const portfolio = this.getPortfolio(userId);
    portfolio.balances[currency] += amount;
    
    this.emit({ type: 'deposit', userId, data: { currency, amount } });
    return true;
  }

  /**
   * Withdraw funds
   */
  withdraw(userId: string, currency: 'qc' | 'usd', amount: number): boolean {
    const portfolio = this.getPortfolio(userId);
    
    const available = portfolio.balances[currency] - portfolio.lockedBalances[currency];
    if (amount > available) return false;
    
    portfolio.balances[currency] -= amount;
    
    this.emit({ type: 'withdrawal', userId, data: { currency, amount } });
    return true;
  }

  /**
   * Convert QBytes to QuantumCoin
   */
  convertQBytesToQC(userId: string, qbytes: number): number {
    const portfolio = this.getPortfolio(userId);
    
    if (qbytes > portfolio.balances.qbytes) {
      return 0;
    }
    
    const qc = qbytes * TRADING_CONSTANTS.QBYTE_TO_QC_RATE;
    
    portfolio.balances.qbytes -= qbytes;
    portfolio.balances.qc += qc;
    
    // Update circulating supply
    this.circulatingSupply += qc;
    
    this.emit({ type: 'conversion', userId, data: { qbytes, qc } });
    return qc;
  }

  /**
   * Credit QBytes from mining
   */
  creditQBytes(userId: string, qbytes: number): void {
    const portfolio = this.getPortfolio(userId);
    portfolio.balances.qbytes += qbytes;
    this.emit({ type: 'qbytes_credited', userId, data: { qbytes } });
  }

  // -------------------------------------------------------------------------
  // Order Management
  // -------------------------------------------------------------------------

  /**
   * Place order
   */
  placeOrder(
    userId: string,
    type: 'buy' | 'sell',
    orderType: 'market' | 'limit' | 'stop',
    amount: number,
    price?: number
  ): Order | null {
    // Validate amount
    if (amount < TRADING_CONSTANTS.MIN_ORDER_SIZE || 
        amount > TRADING_CONSTANTS.MAX_ORDER_SIZE) {
      return null;
    }

    const portfolio = this.getPortfolio(userId);
    const orderPrice = price || this.currentPrice;
    
    // Check balances
    if (type === 'buy') {
      const required = amount * orderPrice;
      const available = portfolio.balances.usd - portfolio.lockedBalances.usd;
      if (required > available) return null;
      
      // Lock funds
      portfolio.lockedBalances.usd += required;
    } else {
      const available = portfolio.balances.qc - portfolio.lockedBalances.qc;
      if (amount > available) return null;
      
      // Lock QC
      portfolio.lockedBalances.qc += amount;
    }

    const order: Order = {
      id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      type,
      orderType,
      price: orderPrice,
      amount,
      filled: 0,
      status: 'pending',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      expiresAt: orderType !== 'market' 
        ? Date.now() + TRADING_CONSTANTS.ORDER_EXPIRY_DEFAULT 
        : undefined,
    };

    this.orders.set(order.id, order);
    this.emit({ type: 'order_placed', userId, data: order });

    // Try to match immediately
    this.matchOrders(order);

    return order;
  }

  /**
   * Cancel order
   */
  cancelOrder(userId: string, orderId: string): boolean {
    const order = this.orders.get(orderId);
    if (!order || order.userId !== userId || order.status === 'filled') {
      return false;
    }

    const portfolio = this.getPortfolio(userId);
    const remaining = order.amount - order.filled;

    // Unlock funds
    if (order.type === 'buy') {
      portfolio.lockedBalances.usd -= remaining * order.price;
    } else {
      portfolio.lockedBalances.qc -= remaining;
    }

    order.status = 'cancelled';
    order.updatedAt = Date.now();

    this.emit({ type: 'order_cancelled', userId, data: order });
    return true;
  }

  /**
   * Get user orders
   */
  getOrders(userId: string, status?: Order['status']): Order[] {
    return Array.from(this.orders.values())
      .filter(o => o.userId === userId && (!status || o.status === status));
  }

  // -------------------------------------------------------------------------
  // Order Matching
  // -------------------------------------------------------------------------

  /**
   * Match orders in the order book
   */
  private matchOrders(newOrder: Order): void {
    const oppositeOrders = Array.from(this.orders.values())
      .filter(o => {
        if (o.id === newOrder.id) return false;
        if (o.status !== 'pending' && o.status !== 'partial') return false;
        if (o.type === newOrder.type) return false;
        
        // Price matching
        if (newOrder.type === 'buy') {
          return o.price <= newOrder.price;
        } else {
          return o.price >= newOrder.price;
        }
      })
      .sort((a, b) => {
        // Best price first
        if (newOrder.type === 'buy') {
          return a.price - b.price;
        } else {
          return b.price - a.price;
        }
      });

    for (const matchOrder of oppositeOrders) {
      if (newOrder.status === 'filled') break;

      const newRemaining = newOrder.amount - newOrder.filled;
      const matchRemaining = matchOrder.amount - matchOrder.filled;
      const tradeAmount = Math.min(newRemaining, matchRemaining);
      const tradePrice = matchOrder.price; // Maker price

      if (tradeAmount <= 0) continue;

      // Execute trade
      this.executeTrade(newOrder, matchOrder, tradeAmount, tradePrice);
    }
  }

  /**
   * Execute trade between two orders
   */
  private executeTrade(
    buyOrder: Order,
    sellOrder: Order,
    amount: number,
    price: number
  ): void {
    const [buyer, seller] = buyOrder.type === 'buy' 
      ? [buyOrder, sellOrder] 
      : [sellOrder, buyOrder];

    const total = amount * price;
    const buyerFee = total * TRADING_CONSTANTS.TAKER_FEE;
    const sellerFee = amount * TRADING_CONSTANTS.MAKER_FEE;

    // Create trade record
    const trade: Trade = {
      id: `trade_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      buyOrderId: buyer.id,
      sellOrderId: seller.id,
      buyerId: buyer.userId,
      sellerId: seller.userId,
      price,
      amount,
      total,
      fee: buyerFee + sellerFee * price,
      timestamp: Date.now(),
    };

    this.trades.push(trade);

    // Update portfolios
    const buyerPortfolio = this.getPortfolio(buyer.userId);
    const sellerPortfolio = this.getPortfolio(seller.userId);

    // Transfer funds
    buyerPortfolio.balances.usd -= (total + buyerFee);
    buyerPortfolio.lockedBalances.usd -= total;
    buyerPortfolio.balances.qc += amount;

    sellerPortfolio.balances.qc -= amount;
    sellerPortfolio.lockedBalances.qc -= amount;
    sellerPortfolio.balances.usd += (total - sellerFee * price);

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
    this.currentPrice = price;
    this.volume24h += total;
    this.volumeQC24h += amount;

    // Emit events
    this.emit({ type: 'trade_executed', userId: buyer.userId, data: trade });
    this.emit({ type: 'trade_executed', userId: seller.userId, data: trade });
    this.emit({ type: 'order_updated', userId: buyer.userId, data: buyer });
    this.emit({ type: 'order_updated', userId: seller.userId, data: seller });
  }

  // -------------------------------------------------------------------------
  // Market Data
  // -------------------------------------------------------------------------

  /**
   * Get current market data
   */
  getMarketData(): MarketData {
    const change24h = this.currentPrice - this.price24hAgo;
    const changePercent24h = (change24h / this.price24hAgo) * 100;

    return {
      price: this.currentPrice,
      change24h,
      changePercent24h,
      high24h: this.high24h,
      low24h: this.low24h,
      volume24h: this.volume24h,
      volumeQC24h: this.volumeQC24h,
      marketCap: this.currentPrice * this.circulatingSupply,
      circulatingSupply: this.circulatingSupply,
      totalSupply: this.totalSupply,
    };
  }

  /**
   * Get order book
   */
  getOrderBook(depth: number = 20): OrderBook {
    const pendingOrders = Array.from(this.orders.values())
      .filter(o => o.status === 'pending' || o.status === 'partial');

    const bids: OrderBookEntry[] = [];
    const asks: OrderBookEntry[] = [];

    // Aggregate bids
    const bidMap = new Map<number, { amount: number; count: number }>();
    for (const order of pendingOrders.filter(o => o.type === 'buy')) {
      const priceKey = Math.floor(order.price * 100) / 100;
      const existing = bidMap.get(priceKey) || { amount: 0, count: 0 };
      bidMap.set(priceKey, {
        amount: existing.amount + (order.amount - order.filled),
        count: existing.count + 1,
      });
    }

    // Aggregate asks
    const askMap = new Map<number, { amount: number; count: number }>();
    for (const order of pendingOrders.filter(o => o.type === 'sell')) {
      const priceKey = Math.floor(order.price * 100) / 100;
      const existing = askMap.get(priceKey) || { amount: 0, count: 0 };
      askMap.set(priceKey, {
        amount: existing.amount + (order.amount - order.filled),
        count: existing.count + 1,
      });
    }

    // Convert to arrays
    for (const [price, data] of bidMap) {
      bids.push({
        price,
        amount: data.amount,
        total: price * data.amount,
        orderCount: data.count,
      });
    }

    for (const [price, data] of askMap) {
      asks.push({
        price,
        amount: data.amount,
        total: price * data.amount,
        orderCount: data.count,
      });
    }

    // Sort
    bids.sort((a, b) => b.price - a.price);
    asks.sort((a, b) => a.price - b.price);

    // Calculate spread
    const bestBid = bids[0]?.price || 0;
    const bestAsk = asks[0]?.price || Infinity;
    const spread = bestAsk - bestBid;
    const spreadPercent = bestBid > 0 ? (spread / bestBid) * 100 : 0;

    return {
      bids: bids.slice(0, depth),
      asks: asks.slice(0, depth),
      spread,
      spreadPercent,
    };
  }

  /**
   * Get price history
   */
  getPriceHistory(period: '1h' | '1d' | '1w' | '1m' = '1d'): PricePoint[] {
    const periodMs = {
      '1h': 60 * 60 * 1000,
      '1d': 24 * 60 * 60 * 1000,
      '1w': 7 * 24 * 60 * 60 * 1000,
      '1m': 30 * 24 * 60 * 60 * 1000,
    };

    const cutoff = Date.now() - periodMs[period];
    return this.priceHistory.filter(p => p.timestamp >= cutoff);
  }

  /**
   * Get recent trades
   */
  getRecentTrades(limit: number = 50): Trade[] {
    return this.trades.slice(-limit).reverse();
  }

  /**
   * Get user trade history
   */
  getUserTrades(userId: string, limit: number = 50): Trade[] {
    return this.trades
      .filter(t => t.buyerId === userId || t.sellerId === userId)
      .slice(-limit)
      .reverse();
  }

  // -------------------------------------------------------------------------
  // Event System
  // -------------------------------------------------------------------------

  private emit(event: TradingEvent): void {
    for (const listener of this.listeners) {
      listener(event);
    }
  }

  onTradingEvent(callback: (event: TradingEvent) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }
}

// ============================================================================
// EVENT TYPES
// ============================================================================

export interface TradingEvent {
  type: 
    | 'price_update'
    | 'order_placed'
    | 'order_cancelled'
    | 'order_updated'
    | 'trade_executed'
    | 'deposit'
    | 'withdrawal'
    | 'conversion'
    | 'qbytes_credited';
  userId?: string;
  data: any;
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let tradingInstance: TradingEngine | null = null;

export function getTradingEngine(): TradingEngine {
  if (!tradingInstance) {
    tradingInstance = new TradingEngine();
  }
  return tradingInstance;
}
