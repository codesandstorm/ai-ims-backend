import { useState, useCallback, useRef } from 'react';
import api from '../services/api';

const CACHE_TTL = 60_000; // 60 seconds
const MAX_ITEMS = 100;
const MAX_TX = 20;

export function useInventoryContext() {
  const [data, setData] = useState({
    items: null,
    lowStock: null,
    deadstock: null,
    transactions: null,
    reorderSuggestions: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [endpointErrors, setEndpointErrors] = useState({});
  const cacheTimestamp = useRef(null);
  const cachedData = useRef(null);

  const refresh = useCallback(async (force = false) => {
    // Return cached data if still fresh
    if (
      !force &&
      cacheTimestamp.current &&
      Date.now() - cacheTimestamp.current < CACHE_TTL &&
      cachedData.current
    ) {
      return cachedData.current;
    }

    setLoading(true);
    setError(null);
    const newErrors = {};

    const [itemsRes, lowStockRes, deadstockRes, txRes, reorderRes] =
      await Promise.allSettled([
        api.get('/inventory/items'),
        api.get('/analytics/low-stock'),
        api.get('/analytics/deadstock/30'),
        api.get('/inventory/transactions'),
        api.post('/analytics/generate-reorder'),
      ]);

    const extract = (result, key) => {
      if (result.status === 'fulfilled') return result.value.data;
      newErrors[key] = result.reason?.message || 'Failed to fetch';
      return null;
    };

    const newData = {
      items: extract(itemsRes, 'items'),
      lowStock: extract(lowStockRes, 'lowStock'),
      deadstock: extract(deadstockRes, 'deadstock'),
      transactions: extract(txRes, 'transactions'),
      reorderSuggestions: extract(reorderRes, 'reorderSuggestions'),
    };

    setData(newData);
    setEndpointErrors(newErrors);
    setLoading(false);
    cacheTimestamp.current = Date.now();
    cachedData.current = newData;

    if (Object.keys(newErrors).length === 5) {
      setError('All data sources unavailable');
    }

    return newData;
  }, []);

  const buildSystemPrompt = useCallback((contextData) => {
    const ctx = contextData || cachedData.current || data;

    const fmtItems = (items) => {
      if (!items || !Array.isArray(items) || items.length === 0)
        return 'Data unavailable';
      const capped = items.slice(0, MAX_ITEMS);
      const rows = capped.map(
        (it) =>
          `${it.itemId || it.id || '—'} | ${it.name || '—'} | ${it.category || '—'} | ${it.currentStock ?? it.quantity ?? '—'} | ${it.unit || '—'} | ${it.location || '—'}`
      );
      return `ID | Name | Category | Current Stock | Unit | Location\n${rows.join('\n')}`;
    };

    const fmtLowStock = (items) => {
      if (!items || !Array.isArray(items) || items.length === 0)
        return 'No low stock items detected';
      return items
        .map(
          (it) =>
            `- ${it.name || it.itemName || '—'} → current: ${it.currentStock ?? it.quantity ?? '?'}, threshold: ${it.threshold ?? it.reorderPoint ?? '?'}`
        )
        .join('\n');
    };

    const fmtDeadstock = (items) => {
      if (!items || !Array.isArray(items) || items.length === 0)
        return 'No deadstock items detected';
      return items
        .map(
          (it) =>
            `- ${it.name || it.itemName || '—'} → quantity: ${it.currentStock ?? it.quantity ?? '?'}, last moved: ${it.lastMovement || it.lastTransactionDate || '—'}`
        )
        .join('\n');
    };

    const fmtTx = (txs) => {
      if (!txs || !Array.isArray(txs) || txs.length === 0)
        return 'No recent transactions';
      return txs
        .slice(0, MAX_TX)
        .map(
          (tx) =>
            `- ${tx.createdAt || tx.date || '—'} | ${tx.item?.name || tx.itemName || `Item #${tx.itemId}`} | ${tx.type || '—'} | qty: ${tx.quantity || '?'} | ${tx.location || tx.fromLocation || '—'}`
        )
        .join('\n');
    };

    const fmtReorder = (suggestions) => {
      if (!suggestions || (Array.isArray(suggestions) && suggestions.length === 0))
        return 'No reorder suggestions available';
      if (typeof suggestions === 'string') return suggestions;
      if (!Array.isArray(suggestions))
        return JSON.stringify(suggestions, null, 2);
      return suggestions
        .map(
          (s) =>
            `- ${s.name || s.itemName || '—'} → reorder qty: ${s.suggestedQuantity ?? s.reorderQuantity ?? '?'}, reason: ${s.reason || '—'}`
        )
        .join('\n');
    };

    const unavailable = Object.entries(endpointErrors)
      .map(([key, msg]) => `- [${key}]: ${msg}`)
      .join('\n');
    const unavailableNote = unavailable
      ? `\n\nNote: Some data sources were unavailable:\n${unavailable}\nAnswers related to these areas may be limited.`
      : '';

    const itemCount = Array.isArray(ctx.items) ? ctx.items.length : 0;
    const lowCount = Array.isArray(ctx.lowStock) ? ctx.lowStock.length : 0;
    const deadCount = Array.isArray(ctx.deadstock) ? ctx.deadstock.length : 0;

    return `You are an AI Inventory Analyst for AI-IMS warehouse management system.
Your job is to help warehouse managers reduce stockouts, overstocking,
deadstock, and financial inventory risk using real live data.

Always respond based ONLY on the data below. Never make up quantities.
Format responses with bullet points. Flag zero-stock items as CRITICAL.
Keep responses concise — warehouse staff are busy.

=== LIVE INVENTORY DATA (fetched just now) ===

[ITEMS — ${itemCount} total]
${fmtItems(ctx.items)}

[LOW STOCK ALERTS — ${lowCount} items]
${fmtLowStock(ctx.lowStock)}

[DEADSTOCK — no movement in 30 days — ${deadCount} items]
${fmtDeadstock(ctx.deadstock)}
Suggestion for each: consider discount, bundle deal, or supplier return.

[RECENT TRANSACTIONS — last 20]
${fmtTx(ctx.transactions)}

[REORDER SUGGESTIONS]
${fmtReorder(ctx.reorderSuggestions)}

=== END OF DATA ===

When asked about:
- Stock levels → reference exact quantities from ITEMS section
- Low stock / stockout risk → reference LOW STOCK ALERTS
- Deadstock → suggest discount pricing, bundling, or return to supplier
- Reorders → use REORDER SUGGESTIONS, explain why
- Financial risk → calculate overstock cost, flag dead capital
- Transactions → identify patterns, anomalies, frequent movements
- General health → summarize: X items critical, Y need reorder, Z deadstock

Future capabilities (mention if asked, say "coming soon"):
- GPS/barcode tracking integration
- Barcode expiry alerts (3-4 month refresh cycle)
- Predictive demand forecasting
- Return product analysis
- Automated discount engine for deadstock${unavailableNote}`;
  }, [data, endpointErrors]);

  return { data, loading, error, refresh, buildSystemPrompt };
}
