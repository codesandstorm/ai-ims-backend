// ─── Smart Mock Chat Service ─────────────────────────────────────────
// Provides realistic AI-like responses when Anthropic API is unavailable.
// Uses keyword-based intent detection + rich dummy warehouse data.

const ITEMS = [
  { name: 'Industrial Bolts M8', cat: 'Fasteners', stock: 12, threshold: 50, loc: 'Zone A', status: '🟡 LOW' },
  { name: 'Safety Gloves L', cat: 'PPE', stock: 0, threshold: 30, loc: 'Zone A', status: '🔴 CRITICAL' },
  { name: 'Hydraulic Oil 5L', cat: 'Lubricants', stock: 3, threshold: 20, loc: 'Zone B', status: '🔴 CRITICAL' },
  { name: 'Pallet Wrap 500m', cat: 'Packaging', stock: 200, threshold: 40, loc: 'Receiving Dock', status: '🟢 HEALTHY' },
  { name: 'Forklift Battery 48V', cat: 'Equipment', stock: 1, threshold: 5, loc: 'Zone C', status: '🔴 CRITICAL' },
  { name: 'Cable Ties 100pk', cat: 'Accessories', stock: 450, threshold: 50, loc: 'Zone A', status: '🟢 HEALTHY' },
  { name: 'Safety Helmet', cat: 'PPE', stock: 8, threshold: 25, loc: 'Zone A', status: '🟡 LOW' },
  { name: 'Warehouse Labels A4', cat: 'Stationery', stock: 67, threshold: 30, loc: 'Zone B', status: '🟢 HEALTHY' },
  { name: 'Diesel Generator 5KW', cat: 'Equipment', stock: 2, threshold: 2, loc: 'Zone C', status: '🟡 BORDERLINE' },
  { name: 'Steel Shelving Unit', cat: 'Furniture', stock: 15, threshold: 5, loc: 'Zone D', status: '🟢 HEALTHY' },
];

const DEADSTOCK = [
  { name: 'Welding Rods 3.2mm', cat: 'Tools', stock: 890, days: 65, value: 72000 },
  { name: 'Bubble Wrap 50m', cat: 'Packaging', stock: 340, days: 45, value: 48000 },
  { name: 'Anti-static Bags', cat: 'Electronics', stock: 1200, days: 90, value: 64000 },
];

const TRANSACTIONS = [
  { date: '2025-05-12', item: 'Safety Gloves L', type: 'OUT', qty: 30, loc: 'Zone A' },
  { date: '2025-05-11', item: 'Hydraulic Oil 5L', type: 'OUT', qty: 17, loc: 'Zone B' },
  { date: '2025-05-10', item: 'Pallet Wrap 500m', type: 'IN', qty: 100, loc: 'Receiving Dock' },
  { date: '2025-05-09', item: 'Forklift Battery 48V', type: 'OUT', qty: 4, loc: 'Zone C' },
  { date: '2025-05-08', item: 'Industrial Bolts M8', type: 'OUT', qty: 38, loc: 'Zone A' },
];

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function delay() {
  return new Promise(r => setTimeout(r, 800 + Math.random() * 700));
}

// ─── Intent Detection ────────────────────────────────────────────────
function detectIntent(msg) {
  const m = msg.toLowerCase();
  const intents = [
    { keys: ['low stock', 'stockout', 'critical', 'running out', 'running low'], intent: 'lowStock' },
    { keys: ['deadstock', 'dead stock', 'no movement', 'slow moving', 'sitting', 'stale'], intent: 'deadstock' },
    { keys: ['reorder', 'replenish', 'order', 'purchase', 'buy', 'supplier'], intent: 'reorder' },
    { keys: ['transaction', 'movement', 'history', 'activity', 'recent'], intent: 'transactions' },
    { keys: ['financial', 'cost', 'capital', 'money', 'value', 'risk', 'loss'], intent: 'financial' },
    { keys: ['discount', 'sale', 'clearance', 'liquidate', 'markdown'], intent: 'discount' },
    { keys: ['return', 'send back', 'supplier return', 'vendor return'], intent: 'returns' },
    { keys: ['barcode', 'scan', 'gps', 'location', 'track'], intent: 'future' },
    { keys: ['forecast', 'predict', 'demand', 'future', 'trend'], intent: 'forecast' },
    { keys: ['hello', 'hi', 'help', 'what can you do', 'capabilities'], intent: 'greeting' },
    { keys: ['inventory', 'stock', 'warehouse', 'status', 'health', 'overview', 'summary'], intent: 'health' },
  ];
  for (const { keys, intent } of intents) {
    if (keys.some(k => m.includes(k))) return intent;
  }
  return 'general';
}

// ─── Response Generators ─────────────────────────────────────────────

const responses = {
  lowStock() {
    const v = [
      () => `## 🔴 Low Stock & Critical Items Report

Based on current warehouse data, **3 items are CRITICAL** and **2 items are LOW**:

| Item | Current Stock | Threshold | Status | Action Required |
|------|:---:|:---:|--------|-----------------|
| **Safety Gloves L** | 0 | 30 | 🔴 STOCKOUT | URGENT — order immediately |
| **Hydraulic Oil 5L** | 3 | 20 | 🔴 CRITICAL | Order within 24 hours |
| **Forklift Battery 48V** | 1 | 5 | 🔴 CRITICAL | Contact PowerPack Solutions |
| **Industrial Bolts M8** | 12 | 50 | 🟡 LOW | Order this week |
| **Safety Helmet** | 8 | 25 | 🟡 LOW | Order this week |

### ⚡ Immediate Actions
- **Safety Gloves L** — Contact **FastFix Supplies** (lead time: 3 days). Order **60 units** minimum to restore buffer
- **Hydraulic Oil 5L** — Contact **LubriCo Industrial** (lead time: 5 days). Order **40 units**
- **Forklift Battery 48V** — Contact **PowerPack Solutions** (lead time: 7 days). Order **10 units**

### 💰 Estimated Revenue Risk
Stockouts on these items could cause an estimated **₹2,40,000/week** in operational delays.`,

      () => `## ⚠️ Stock Alert Summary

Your warehouse has **5 items requiring attention**:

### 🔴 CRITICAL (Immediate Action Needed)
- **Safety Gloves L** — **0 units** remaining (threshold: 30). Complete stockout! Workers cannot operate without PPE
- **Hydraulic Oil 5L** — Only **3 units** left (threshold: 20). Equipment maintenance at risk
- **Forklift Battery 48V** — **1 unit** remaining (threshold: 5). Forklift operations will halt if depleted

### 🟡 LOW STOCK (Order This Week)
- **Industrial Bolts M8** — **12 units** (threshold: 50). Assembly line impact within days
- **Safety Helmet** — **8 units** (threshold: 25). PPE compliance at risk

### Recommended Suppliers
| Supplier | Items | Lead Time |
|----------|-------|-----------|
| FastFix Supplies | Bolts, Gloves, Helmets | 3 days |
| LubriCo Industrial | Hydraulic Oil | 5 days |
| PowerPack Solutions | Forklift Battery | 7 days |`
    ];
    return pick(v)();
  },

  deadstock() {
    const v = [
      () => `## 📦 Deadstock Analysis — Items With No Movement

**3 items** have had zero movement in 30+ days, tying up **₹1,84,000** in dead capital:

| Item | Qty | Days Idle | Est. Value | Urgency |
|------|:---:|:---------:|:----------:|---------|
| **Anti-static Bags** | 1,200 | 90 days | ₹64,000 | 🔴 High |
| **Welding Rods 3.2mm** | 890 | 65 days | ₹72,000 | 🟡 Medium |
| **Bubble Wrap 50m** | 340 | 45 days | ₹48,000 | 🟡 Medium |

### 💡 Recommended Actions

**1. Anti-static Bags** (90 days idle — highest urgency)
- Offer **30% discount** to electronics department or B2B buyers
- Bundle with other packaging items as a "combo deal"
- Negotiate **supplier return** if within return window

**2. Welding Rods 3.2mm** (65 days idle)
- Run **20% clearance sale** to local workshops
- Contact original supplier for **exchange or credit**
- Consider inter-warehouse transfer if other locations need them

**3. Bubble Wrap 50m** (45 days idle)
- Bundle with **Pallet Wrap** for packaging combo at 15% off
- Promote to e-commerce shipping departments
- This item may pick up seasonally — monitor for 2 more weeks

### 📊 Financial Impact
- Total dead capital: **₹1,84,000**
- Monthly carrying cost: **₹12,000**
- If liquidated at 25% discount: recover **₹1,38,000**`,

      () => `## 🔍 Deadstock Report

I found **3 items with zero movement** — here's the breakdown:

- 📦 **Anti-static Bags** — **1,200 units** sitting for **90 days**. Value: ₹64,000. *Recommendation: 30% markdown or supplier return*
- 📦 **Welding Rods 3.2mm** — **890 units** idle for **65 days**. Value: ₹72,000. *Recommendation: Offer to local workshops at 20% off*
- 📦 **Bubble Wrap 50m** — **340 units** unmoved for **45 days**. Value: ₹48,000. *Recommendation: Bundle with Pallet Wrap*

### 💰 Total Capital Locked: ₹1,84,000
### 📉 Monthly Carrying Cost: ₹12,000

**Top 3 Actions:**
1. Start a **clearance campaign** for Anti-static Bags this week
2. Contact supplier about **return/exchange** for Welding Rods
3. Create **bundle pricing** for Bubble Wrap + Pallet Wrap`
    ];
    return pick(v)();
  },

  reorder() {
    return `## 🔄 Reorder Suggestions

Based on current stock levels, thresholds, and supplier lead times:

| Item | Current | Reorder Qty | Supplier | Lead Time | Reason |
|------|:-------:|:-----------:|----------|:---------:|--------|
| **Safety Gloves L** | 0 | 60 | FastFix Supplies | 3 days | 🔴 Complete stockout — PPE required |
| **Hydraulic Oil 5L** | 3 | 40 | LubriCo Industrial | 5 days | 🔴 Below 15% of threshold |
| **Forklift Battery 48V** | 1 | 10 | PowerPack Solutions | 7 days | 🔴 Only 1 unit — operations at risk |
| **Industrial Bolts M8** | 12 | 80 | FastFix Supplies | 3 days | 🟡 76% below threshold |
| **Safety Helmet** | 8 | 40 | FastFix Supplies | 3 days | 🟡 68% below threshold |

### 📋 Consolidated Purchase Orders
- **FastFix Supplies** — Gloves (60) + Bolts (80) + Helmets (40) = combined order for better pricing
- **LubriCo Industrial** — Hydraulic Oil (40 units)
- **PowerPack Solutions** — Forklift Battery (10 units)

### ⚡ Priority
1. **Safety Gloves** — Order TODAY (PPE compliance)
2. **Hydraulic Oil** — Order within 24 hours
3. **Forklift Battery** — Order within 48 hours
4. **Bolts & Helmets** — Order this week

💰 Estimated reorder cost: **₹1,15,000** — well within operational budget to prevent **₹2,40,000/week** in stockout losses.`;
  },

  health() {
    const healthy = ITEMS.filter(i => i.status.includes('HEALTHY')).length;
    const low = ITEMS.filter(i => i.status.includes('LOW') || i.status.includes('BORDERLINE')).length;
    const critical = ITEMS.filter(i => i.status.includes('CRITICAL')).length;
    const score = Math.max(1, Math.round(10 - critical * 2 - low * 0.5 - DEADSTOCK.length * 0.5));

    const v = [
      () => `## 📊 Warehouse Health Summary

### Overall Health Score: **${score}/10** ${score <= 4 ? '🔴' : score <= 6 ? '🟡' : '🟢'}

| Category | Count | Status |
|----------|:-----:|--------|
| 🟢 Healthy Items | ${healthy} | Adequate stock levels |
| 🟡 Low / Borderline | ${low} | Need restocking soon |
| 🔴 Critical / Stockout | ${critical} | Immediate action required |
| 📦 Deadstock Items | ${DEADSTOCK.length} | No movement 30+ days |

### 🔥 Top 3 Immediate Actions
1. **Order Safety Gloves L** — Complete stockout, PPE non-compliance risk
2. **Restock Hydraulic Oil** — Only 3 units, equipment maintenance blocked
3. **Liquidate Anti-static Bags** — 90 days idle, ₹64,000 dead capital

### 💰 Financial Snapshot
- **Dead capital locked**: ₹1,84,000 in deadstock
- **Stockout risk**: ₹2,40,000/week potential revenue loss
- **Carrying cost**: ₹12,000/month on idle inventory
- **Active inventory**: 10 tracked items across 4 zones

### 📈 Positive Notes
- **Pallet Wrap** well-stocked at 200 units (5x threshold)
- **Cable Ties** healthy at 450 units
- **Steel Shelving** comfortable at 15 units
- Recent inbound: 100 units of Pallet Wrap received on May 10`,

      () => `## 🏭 Warehouse Status Overview

**Health Score: ${score}/10** — Your warehouse needs attention in several areas.

### Quick Stats
- **${healthy}** items at healthy levels 🟢
- **${low}** items low or borderline 🟡  
- **${critical}** items critical or out of stock 🔴
- **${DEADSTOCK.length}** deadstock items 📦

### ⚠️ Biggest Concerns
- **Safety Gloves** are completely out — this is a **compliance issue**
- **3 deadstock items** are locking up **₹1,84,000** in capital
- **Forklift Battery** at 1 unit — one more checkout and operations halt

### ✅ What's Going Well
- Packaging supplies (Pallet Wrap, Cable Ties) are well-stocked
- Steel Shelving and Labels at comfortable levels
- Recent restocking activity shows good procurement rhythm

### 💡 Recommendation
Focus on **3 immediate purchase orders** to FastFix, LubriCo, and PowerPack. Estimated cost: ₹1,15,000. This prevents ₹2,40,000/week in losses.`
    ];
    return pick(v)();
  },

  transactions() {
    return `## 📋 Recent Transaction Analysis

### Last 5 Transactions

| Date | Item | Type | Qty | Location |
|------|------|:----:|:---:|----------|
| 2025-05-12 | **Safety Gloves L** | ⬆️ OUT | 30 | Zone A |
| 2025-05-11 | **Hydraulic Oil 5L** | ⬆️ OUT | 17 | Zone B |
| 2025-05-10 | **Pallet Wrap 500m** | ⬇️ IN | 100 | Receiving Dock |
| 2025-05-09 | **Forklift Battery 48V** | ⬆️ OUT | 4 | Zone C |
| 2025-05-08 | **Industrial Bolts M8** | ⬆️ OUT | 38 | Zone A |

### 📊 Patterns Identified
- **4 out of 5** recent transactions are **outbound** — high consumption rate
- **Zone A** is the most active zone (Gloves + Bolts)
- **Safety Gloves** depleted entirely in one transaction (30 units OUT → 0 remaining) ⚠️
- Only **1 inbound** shipment in the last 5 days — procurement needs to accelerate

### ⚠️ Anomalies
- The **Safety Gloves** outbound of 30 units at once is unusually large. Was this a bulk department request or an error? Worth verifying
- **Forklift Battery** — 4 units out in one go is significant for a low-stock item

### 💡 Recommendation
Increase inbound frequency. The current OUT:IN ratio of 4:1 is unsustainable and will lead to more stockouts.`;
  },

  financial() {
    const v = [
      () => `## 💰 Financial Risk Report

### Inventory Financial Summary

| Risk Category | Amount | Impact |
|---------------|:------:|--------|
| 🔴 Stockout Revenue Loss | **₹2,40,000/week** | Operations disrupted |
| 📦 Dead Capital (Deadstock) | **₹1,84,000** | Locked, depreciating |
| 📉 Monthly Carrying Cost | **₹12,000/month** | Ongoing waste |
| 💳 Required Reorder Investment | **₹1,15,000** | One-time to fix critical |

### Deadstock Value Breakdown
- **Welding Rods 3.2mm** — ₹72,000 (65 days idle)
- **Anti-static Bags** — ₹64,000 (90 days idle)
- **Bubble Wrap 50m** — ₹48,000 (45 days idle)

### 📊 Risk Assessment
1. **Highest risk**: Safety Gloves stockout — PPE non-compliance can trigger regulatory fines of ₹50,000+
2. **Operational risk**: Forklift Battery at 1 unit — forklift downtime costs ~₹35,000/day
3. **Capital efficiency**: Deadstock ROI is **0%** — that ₹1,84,000 could fund all critical reorders

### 💡 Recommended Financial Actions
- Invest **₹1,15,000** in critical reorders → prevents ₹2,40,000/week loss (20x ROI)
- Liquidate deadstock at 25% discount → recover **₹1,38,000**
- Net result: **₹23,000 surplus** after fixing all critical issues
- Set up **automated reorder triggers** to prevent future stockouts`,

      () => `## 💰 Inventory Financial Analysis

### Key Figures
- **₹2,40,000/week** at risk from current stockouts
- **₹1,84,000** locked in deadstock (zero movement 30+ days)
- **₹12,000/month** wasted on carrying costs for idle items
- **₹1,15,000** needed to restock all critical items

### ROI Calculation
If you spend ₹1,15,000 on emergency reorders today:
- You prevent **₹2,40,000/week** in operational losses
- **ROI: 208%** in the first week alone
- Break-even in **less than 3 days**

### Dead Capital Recovery
Liquidating deadstock at 20-30% discount recovers up to **₹1,38,000** — enough to fund the entire restock.

**Bottom line: The math is clear. Reorder critical items immediately and start a deadstock clearance campaign.**`
    ];
    return pick(v)();
  },

  discount() {
    return `## 🏷️ Deadstock Discount Strategy

### Recommended Markdown Plan

| Item | Current Qty | Days Idle | Suggested Discount | Expected Recovery |
|------|:-----------:|:---------:|:------------------:|:-----------------:|
| **Anti-static Bags** | 1,200 | 90 days | 30% off | ₹44,800 |
| **Welding Rods 3.2mm** | 890 | 65 days | 20% off | ₹57,600 |
| **Bubble Wrap 50m** | 340 | 45 days | 15% off | ₹40,800 |

### 📋 Strategy Per Item

**Anti-static Bags** (highest urgency — 90 days)
- Offer to electronics repair shops and e-commerce packagers
- Bundle: 100 bags + 50m Bubble Wrap for ₹2,500 (vs ₹3,200 separate)
- List on B2B marketplace at 30% off

**Welding Rods 3.2mm** (65 days)
- Contact local fabrication workshops — bulk deal at 20% off
- Offer to welding training institutes at subsidized rate
- Negotiate supplier credit or exchange for faster-moving items

**Bubble Wrap 50m** (45 days — monitor first)
- Bundle with Pallet Wrap as "Shipping Essentials Pack"
- This item may see seasonal pickup — consider waiting 2 weeks
- If no movement by day 60: apply 20% discount

### 💰 Total Potential Recovery: **₹1,43,200** (vs ₹1,84,000 face value)
### 📉 Loss from discounting: **₹40,800** — still better than ₹1,84,000 locked forever`;
  },

  returns() {
    return `## 🔄 Supplier Return Analysis

### Items Eligible for Return

| Item | Supplier | Qty | Return Window | Restocking Fee |
|------|----------|:---:|:-------------:|:--------------:|
| **Anti-static Bags** | — | 1,200 | Check contract | ~5-10% |
| **Welding Rods 3.2mm** | — | 890 | Check contract | ~5-10% |

### 📋 Steps to Process Returns
1. **Check purchase contracts** for return/exchange clauses
2. **Contact supplier** — negotiate credit note vs. cash refund
3. **Calculate net recovery** after restocking fees (typically 5-10%)
4. **Ship items** within return window

### 💡 Alternative: Supplier Exchange
Instead of returning for refund, negotiate **exchange for needed items**:
- Trade Welding Rods → Industrial Bolts M8 (same supplier category)
- Trade Anti-static Bags → items with higher turnover

### ⚠️ Note
Return policies vary by supplier. Contact your procurement team to verify contracts. This feature will be enhanced with automated supplier return tracking — **coming soon**.`;
  },

  future() {
    return `## 🚀 Coming Soon — Advanced Features

These capabilities are currently in development for AI-IMS:

### 📍 GPS & Barcode Tracking
- Real-time location tracking of inventory within zones
- Barcode scanning for instant stock updates
- Barcode expiry alerts with **3-4 month refresh cycle**
- Mobile app integration for warehouse floor use

### 📊 Predictive Demand Forecasting
- ML-powered demand prediction based on historical patterns
- Seasonal trend analysis
- Automatic safety stock calculations
- Lead time optimization

### 🔄 Automated Returns Engine
- Smart detection of return-eligible items
- Automated supplier communication
- Return ROI calculator

### 🏷️ Dynamic Pricing for Deadstock
- Automated discount recommendations based on item age
- Price elasticity analysis
- Competitive pricing benchmarks

**Current Status:** These features are in the development pipeline. Stay tuned for updates! In the meantime, I can help you with all current inventory analysis and recommendations.`;
  },

  forecast() {
    return `## 📈 Demand Forecast Preview

Based on recent transaction patterns, here's a preliminary outlook:

### High-Demand Items (Next 2 Weeks)
- **Safety Gloves L** — Expect **50-60 units** needed (currently: 0 🔴)
- **Industrial Bolts M8** — Expect **40-50 units** needed (currently: 12 🟡)
- **Hydraulic Oil 5L** — Expect **15-20 units** needed (currently: 3 🔴)

### Stable Demand
- **Pallet Wrap 500m** — ~40 units/month (well stocked at 200 🟢)
- **Cable Ties 100pk** — ~30 units/month (healthy at 450 🟢)

### Seasonal Considerations
- PPE items typically see **20% increase** during audit seasons
- Packaging demand may spike during quarter-end shipping rushes

### ⚠️ Note
Full predictive forecasting with ML models is **coming soon**. These estimates are based on recent transaction velocity and historical patterns. For more accurate forecasting, we'll need 3+ months of continuous data.`;
  },

  greeting() {
    const v = [
      () => `## 👋 Hello! I'm your AI Inventory Assistant

I can help you with:

- 📦 **Stock Levels** — Check current inventory for any item
- 🔴 **Low Stock Alerts** — See what needs restocking urgently
- 📊 **Deadstock Analysis** — Find items with no movement
- 🔄 **Reorder Suggestions** — Smart reorder recommendations
- 💰 **Financial Risk** — Understand stockout costs and dead capital
- 📋 **Transaction History** — Recent movements and patterns
- 🏷️ **Discount Strategy** — How to liquidate slow-moving items

**Try asking me:**
- "Show low stock items"
- "What's our deadstock situation?"
- "Give me a financial risk report"
- "Warehouse health check"

I have access to your live warehouse data and will base all answers on actual numbers. How can I help?`,

      () => `## 🤖 Welcome to AI-IMS Assistant!

I'm here to help you manage your warehouse inventory smarter. Here's what I can do:

- 📊 Analyze stock levels and identify critical shortages
- 🔄 Suggest optimal reorder quantities and timing
- 📦 Identify deadstock and recommend liquidation strategies
- 💰 Calculate financial risk from stockouts and overstock
- 📋 Analyze transaction patterns and anomalies

Just ask me anything about your inventory! For example:
- "Give me a warehouse health summary"
- "Which items need reordering?"
- "Show me the deadstock report"
- "What's our financial risk exposure?"`
    ];
    return pick(v)();
  },

  general() {
    return `## 📦 Inventory Quick Overview

Here's a snapshot of your current warehouse status:

**Total Items Tracked:** 10 active + 3 deadstock

### Items by Status
- 🟢 **Healthy (4):** Pallet Wrap, Cable Ties, Labels, Steel Shelving
- 🟡 **Low/Borderline (3):** Industrial Bolts, Safety Helmet, Diesel Generator
- 🔴 **Critical (3):** Safety Gloves (STOCKOUT), Hydraulic Oil, Forklift Battery

### Key Metrics
- **Dead capital:** ₹1,84,000 in 3 deadstock items
- **Stockout risk:** ₹2,40,000/week estimated loss
- **Items needing reorder:** 5

Would you like me to dive deeper into any specific area? Try asking about:
- Low stock alerts
- Deadstock analysis
- Reorder suggestions
- Financial risk report`;
  },
};

/**
 * Generate a smart mock response based on user message intent.
 * @param {string} userMessage
 * @returns {Promise<string>} Markdown-formatted response
 */
export async function getMockResponse(userMessage) {
  await delay();
  const intent = detectIntent(userMessage);
  const generator = responses[intent] || responses.general;
  return generator();
}
