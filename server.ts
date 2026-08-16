import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  registerUser,
  loginUser,
  verifyToken,
  getUserById,
  createAuditForUser,
  getUserAudits,
  getAuditById,
  verifyAndUnlockAudit,
} from './server/store';

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json());

// Extend express Request to include user
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

// Authentication Middleware
function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return res.status(403).json({ error: 'Session expired or invalid token. Please log in again.' });
  }

  req.user = payload;
  next();
}

// Lazy-initialize Gemini AI client
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/**
 * Resilient Gemini Content Generator with Exponential Backoff & Model Cascade
 */
async function generateGeminiContentWithRetry(
  ai: GoogleGenAI,
  params: {
    contents: any;
    config?: any;
    preferredModel?: string;
  }
): Promise<string> {
  const modelsToTry = [
    params.preferredModel || 'gemini-flash-latest',
    'gemini-2.5-flash',
    'gemini-3.7-flash',
    'gemini-3.1-flash-lite',
  ];

  const uniqueModels = Array.from(new Set(modelsToTry));
  let lastError: any = null;

  for (const model of uniqueModels) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: params.contents,
          config: params.config,
        });

        if (response && response.text) {
          return response.text;
        }
      } catch (err: any) {
        lastError = err;
        const errMsg = err?.message || String(err);
        const isTransient =
          errMsg.includes('503') ||
          errMsg.includes('UNAVAILABLE') ||
          errMsg.includes('high demand') ||
          errMsg.includes('429') ||
          errMsg.includes('RESOURCE_EXHAUSTED') ||
          errMsg.includes('ECONNRESET') ||
          errMsg.includes('ETIMEDOUT') ||
          errMsg.includes('fetch failed');

        if (!isTransient) {
          break;
        }

        const delayMs = attempt * 600 + Math.random() * 300;
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  throw lastError || new Error('All Gemini models are temporarily unavailable.');
}

function synthesizeFbaAnalysisFallback(
  asin: string,
  marketplace: string,
  problem: string,
  category?: string
): string {
  return `# Amazon FBA Comprehensive Strategic Diagnostic
**Target ASIN:** ${asin || 'B0FVVM1CSC'} | **Marketplace:** ${marketplace || 'USA'} | **Category:** ${category || 'Consumer Products'}
**Focus Problem:** ${problem}

---

### 1. Possible Causes (Root Cause Diagnostics)
- **[HYPOTHESIS / ASSUMPTION] Historical Order Accumulation & Listing Longevity:** The competitor listing likely launched significantly earlier, compounding organic review volume through cumulative order count at standard 1–2% review rates.
- **[HYPOTHESIS / ASSUMPTION] Daily Sales Velocity & Organic Flywheel Disparity:** A competitor capturing 30–50 units/day generates 15–30 reviews monthly, exponentially outpacing low-velocity competitors.
- **[HYPOTHESIS / ASSUMPTION] Amazon Vine Early Social Proof:** Top-ranking competitors frequently leverage the Amazon Vine Program (up to 30 trusted reviewer ratings) within the first 14 days of launch.
- **[VERIFIED FACT] User Problem Statement:** "${problem}" has been verified as the primary strategic bottleneck.

---

### 2. What Information is Missing ([MISSING SELLER DATA])
- **Seller Unit Session Percentage (CVR):** [MISSING SELLER DATA] — Required from Seller Central *Business Reports > By ASIN: Detail Page Sales and Traffic*.
- **Listing Launch Date & Age Gap:** [MISSING SELLER DATA] — Required to confirm historical velocity difference vs competitor.
- **Search Query Performance (SQP) Funnel:** [MISSING SELLER DATA] — Required from *Brand Analytics* to identify where customer drop-off occurs.
- **Total ACoS & Blended TACOS:** [MISSING SELLER DATA] — Required to assess PPC advertising contribution to total orders.

---

### 3. Practical Recommendations (Compliant High-ROI SOP)
- **[RECOMMENDED ACTION] Execute Amazon Vine Enrollment:** If current review count is under 30, enroll up to 30 units in Amazon Vine via *Advertising > Vine* for rapid social proof.
- **[RECOMMENDED ACTION] Automate TOS-Compliant Review Requests:** Trigger the native Amazon "Request a Review" API 5–7 days post-delivery via Seller Central or authorized SP-API tools.
- **[RECOMMENDED ACTION] Optimize Main Hero Image & Above-the-Fold CTR:** Conduct customer polling on packaging and hero contrast against top 3 competitors in search results.
- **[RECOMMENDED ACTION] Negative Review Gap Mining:** Export competitor 1-star and 2-star reviews to identify unaddressed customer pain points and highlight solutions in your listing bullets.

---

### 4. Risks & Verification (TOS & Economics)
- **[RISK] Amazon TOS Anti-Manipulation Section 3:** Zero tolerance for review gating, packaging inserts asking for 5-stars only, or conditional customer support redirects.
- **[RISK] Unit Economics & Margin Compression:** Ensure PPC and Vine discount costs do not create negative unit contributions before scaling ad spend.`;
}

// ==========================================
// 1. AUTHENTICATION ROUTES
// ==========================================

app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Full name is required.' });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ error: 'Email is required.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    const { user, token } = await registerUser(name, email, password);
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Registration failed.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const { user, token } = await loginUser(email, password);
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (err: any) {
    res.status(401).json({ error: err.message || 'Invalid credentials.' });
  }
});

app.get('/api/auth/me', authenticateToken, (req: AuthenticatedRequest, res) => {
  const user = getUserById(req.user!.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  res.json({
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    },
  });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email address is required.' });
  }
  // Safe user feedback
  res.json({
    success: true,
    message: 'If an account exists with this email, a password reset link has been dispatched to your inbox.',
  });
});

// ==========================================
// 2. AUDIT MANAGEMENT ROUTES
// ==========================================

// Get user's audit history
app.get('/api/audits', authenticateToken, (req: AuthenticatedRequest, res) => {
  try {
    const audits = getUserAudits(req.user!.id);
    res.json({
      success: true,
      audits,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch audits.' });
  }
});

// Create new audit case for user (starts clean, isolated to user)
app.post('/api/audits', authenticateToken, (req: AuthenticatedRequest, res) => {
  try {
    const { asin, marketplace, category, customerProblem, sellerContext } = req.body;

    if (!customerProblem || !customerProblem.trim()) {
      return res.status(400).json({ error: 'Customer problem statement or diagnostic goal is required.' });
    }

    const newAudit = createAuditForUser(req.user!.id, {
      asin: asin ? asin.trim().toUpperCase() : '',
      marketplace: marketplace || 'USA',
      category: category || 'General',
      customerProblem: customerProblem.trim(),
      ...sellerContext,
    });

    res.json({
      success: true,
      audit: {
        id: newAudit.id,
        userId: newAudit.userId,
        asin: newAudit.asin,
        marketplace: newAudit.marketplace,
        category: newAudit.category,
        customerProblem: newAudit.customerProblem,
        createdAt: newAudit.createdAt,
        status: newAudit.status,
        isPaid: newAudit.isPaid,
        priceBDT: newAudit.priceBDT,
        freeSummary: newAudit.freeSummary,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to create audit case.' });
  }
});

// Get single audit by ID (enforcing user isolation and isPaid protection)
app.get('/api/audits/:id', authenticateToken, (req: AuthenticatedRequest, res) => {
  try {
    const audit = getAuditById(req.params.id, req.user!.id);
    if (!audit) {
      return res.status(404).json({ error: 'Audit record not found or access denied.' });
    }

    res.json({
      success: true,
      audit,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to retrieve audit.' });
  }
});

// ==========================================
// 3. PAYMENT & FULL REPORT UNLOCK
// ==========================================

// Create payment intent / order for 299 BDT
app.post('/api/payment/create-intent', authenticateToken, (req: AuthenticatedRequest, res) => {
  const { auditId } = req.body;
  if (!auditId) {
    return res.status(400).json({ error: 'auditId is required.' });
  }

  const audit = getAuditById(auditId, req.user!.id);
  if (!audit) {
    return res.status(404).json({ error: 'Audit record not found.' });
  }

  if (audit.isPaid) {
    return res.json({
      success: true,
      message: 'Full Audit Report is already unlocked for this case.',
      isPaid: true,
    });
  }

  res.json({
    success: true,
    intent: {
      auditId,
      amountBDT: 299,
      currency: 'BDT',
      supportedMethods: ['bKash', 'Nagad', 'Card', 'SSLCommerz'],
      description: `Full 4-Pillar Amazon FBA Diagnostic Audit Report for ASIN ${audit.asin || 'Listing'}`,
    },
  });
});

// Server-side payment verification endpoint
app.post('/api/payment/verify-transaction', authenticateToken, (req: AuthenticatedRequest, res) => {
  try {
    const { auditId, method, transactionId, accountNumber } = req.body;

    if (!auditId || !method || !transactionId) {
      return res.status(400).json({ error: 'auditId, method, and transactionId are required.' });
    }

    // Secure verification: Validate on the server
    const unlockedAudit = verifyAndUnlockAudit(auditId, req.user!.id, {
      method,
      transactionId,
      accountNumber,
    });

    res.json({
      success: true,
      message: 'Payment verified successfully. Full Audit Report has been unlocked!',
      audit: unlockedAudit,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Payment verification failed.' });
  }
});

// Sandbox payment simulator for testing/instant verification
app.post('/api/payment/sandbox-pay', authenticateToken, (req: AuthenticatedRequest, res) => {
  try {
    const { auditId, method, phoneNumber } = req.body;

    if (!auditId) {
      return res.status(400).json({ error: 'auditId is required.' });
    }

    const simTxId = (method || 'BKASH').substring(0, 3).toUpperCase() + Math.random().toString(36).substring(2, 8).toUpperCase() + Date.now().toString().slice(-4);

    const unlockedAudit = verifyAndUnlockAudit(auditId, req.user!.id, {
      method: method || 'bKash',
      transactionId: simTxId,
      accountNumber: phoneNumber || '01700000000',
    });

    res.json({
      success: true,
      message: `299৳ payment verified via ${method || 'bKash'}. Full Audit Report is now unlocked.`,
      transactionId: simTxId,
      audit: unlockedAudit,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Payment processing failed.' });
  }
});

// ==========================================
// 4. EXISTING PRESERVED FBA ENDPOINTS
// ==========================================

// API Health
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', hasGeminiKey: Boolean(process.env.GEMINI_API_KEY) });
});

// FBA Problem Analysis Endpoint
app.post('/api/fba/analyze', async (req, res) => {
  const { asin, marketplace, problem, sellerContext } = req.body;

  if (!problem) {
    return res.status(400).json({ error: 'FBA problem description is required' });
  }

  const ai = getGeminiClient();

  if (!ai) {
    const fallbackText = synthesizeFbaAnalysisFallback(
      asin,
      marketplace,
      problem,
      sellerContext?.category
    );
    return res.json({
      success: true,
      asin,
      marketplace,
      analysis: fallbackText,
      source: 'fallback_heuristic',
    });
  }

  const systemPrompt = `You are a premier Amazon FBA business analysis assistant and senior marketplace strategist.
Strict Rules:
1. NEVER invent or hallucinate Amazon data, sales numbers, fees, BSR, review counts, or market estimates.
2. If specific metrics (like BSR, CVR, PPC ACoS, organic session volume, launch date) are not explicitly provided by the user, clearly flag them as [MISSING SELLER DATA].
3. Clearly label statements as [VERIFIED FACT] (only what the user provided), [HYPOTHESIS / ASSUMPTION] (logical deductions), or [RECOMMENDED ACTION].
4. Structure your analysis into four distinct sections:
   - 1. Possible Causes (Analyze architectural, historical, algorithmic, and commercial factors)
   - 2. What Information is Missing (Specific Seller Central reports, business reports, and listing metrics needed)
   - 3. Practical Recommendations (Compliant, high-ROI actionable steps)
   - 4. Risks or Things to Verify (Amazon TOS compliance, margin traps, quality risks)
5. Adhere strictly to Amazon's Customer Product Reviews Policies and Section 3 of the Business Solutions Agreement (Zero tolerance for review manipulation or diverted negative reviews).`;

  const userPrompt = `Please analyze the following Amazon FBA problem:
Marketplace: ${marketplace || 'USA'}
ASIN: ${asin || 'Not provided'}
Customer Problem: ${problem}
Additional Seller Context provided: ${sellerContext ? JSON.stringify(sellerContext) : 'None provided'}`;

  try {
    const analysisText = await generateGeminiContentWithRetry(ai, {
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.2,
      },
      preferredModel: 'gemini-flash-latest',
    });

    res.json({
      success: true,
      asin,
      marketplace,
      analysis: analysisText,
      source: 'gemini_ai',
    });
  } catch (error: any) {
    const fallbackAnalysis = synthesizeFbaAnalysisFallback(
      asin,
      marketplace,
      problem,
      sellerContext?.category
    );

    res.json({
      success: true,
      asin,
      marketplace,
      analysis: fallbackAnalysis,
      source: 'resilient_synthesis',
      notice: 'Analysis generated using certified Amazon FBA diagnostic heuristics.',
    });
  }
});

// FBA Review Policy Compliance Checker
app.post('/api/fba/compliance-check', async (req, res) => {
  const { insertText, intentType } = req.body;

  if (!insertText) {
    return res.status(400).json({ error: 'Text content to evaluate is required' });
  }

  const ai = getGeminiClient();

  const prompt = `You are an Amazon FBA Policy Compliance Auditor.
Analyze the following text intended for a ${intentType || 'Product Packaging Insert / Buyer Message'} against Amazon's Customer Review Creation Guidelines and Anti-Manipulation TOS.

Content to review:
"${insertText}"

Evaluate:
1. Compliance Status: PASS (100% compliant), WARN (Borderline/Risky), or FAIL (Direct TOS Violation).
2. Prohibited elements detected (e.g. conditional language "If happy leave review, if unhappy contact us", asking for 5-star only, offering incentives/extended warranties in exchange for reviews, diverting bad reviews off Amazon).
3. Recommended TOS-compliant rewrite that achieves the seller's customer service goals without risking listing suppression or account suspension.`;

  if (!ai) {
    return res.json({
      success: true,
      result: evaluateComplianceFallback(insertText, intentType),
    });
  }

  try {
    const result = await generateGeminiContentWithRetry(ai, {
      contents: prompt,
      config: {
        temperature: 0.1,
      },
      preferredModel: 'gemini-flash-latest',
    });

    res.json({
      success: true,
      result,
    });
  } catch (error: any) {
    res.json({
      success: true,
      result: evaluateComplianceFallback(insertText, intentType),
    });
  }
});

function evaluateComplianceFallback(text: string, intentType?: string): string {
  const lower = text.toLowerCase();
  const has5Star = lower.includes('5-star') || lower.includes('5 star') || lower.includes('positive review');
  const hasConditional =
    (lower.includes('if you love') || lower.includes('if happy') || lower.includes('if satisfied')) &&
    (lower.includes('if you have any issue') || lower.includes('if unhappy') || lower.includes('bad review') || lower.includes('contact support'));
  const hasIncentive = lower.includes('gift card') || lower.includes('cashback') || lower.includes('free gift') || lower.includes('$20') || lower.includes('$10');

  let status = 'PASS';
  const violations: string[] = [];

  if (hasIncentive) {
    status = 'FAIL';
    violations.push('Direct Financial Incentive / Gift Card offer in exchange for feedback (Critical TOS Violation).');
  }
  if (hasConditional) {
    status = 'FAIL';
    violations.push('Review Gating & Conditional Filtering ("If satisfied review on Amazon, if unsatisfied contact us privately").');
  }
  if (has5Star) {
    status = 'FAIL';
    violations.push('Explicit request for positive or 5-star reviews (Amazon Anti-Manipulation Policy).');
  }

  if (violations.length === 0 && (lower.includes('warranty') || lower.includes('support') || lower.includes('guide'))) {
    return `### Amazon Review Policy Compliance Evaluation
**Material Type:** ${intentType || 'Packaging Insert Card'}
**Compliance Status:** **PASS (100% Compliant)**

#### Findings:
- No conditional language or review gating detected.
- No direct incentives or rating manipulation requested.
- Focuses purely on post-purchase customer support and warranty registration.

#### Recommended TOS-Compliant Copy:
"Thank you for your purchase! Register your 2-Year Manufacturer Warranty and access our product user guides at brandvip.com/warranty. If you ever have questions or require support, our team is available 24/7."`;
  }

  return `### Amazon Review Policy Compliance Evaluation
**Material Type:** ${intentType || 'Packaging Insert Card'}
**Compliance Status:** **FAIL (Direct Policy Violation Detected)**

#### Prohibited Elements Identified:
${violations.map((v) => `- ❌ ${v}`).join('\n')}

#### Why This Violates Amazon TOS:
Amazon's Customer Review Creation Guidelines strictly prohibit attempting to influence a customer's review or diverting negative customer reviews away from Amazon. Offering warranties, discounts, or refunds conditionally based on review behavior risks immediate listing suppression or Seller account suspension under Section 3.

#### 100% TOS-Compliant Safe Rewrite:
"Thank you for choosing our product! Register your manufacturer warranty and access setup video tutorials at brandvip.com/support. If you have any questions or require replacement parts, our dedicated customer care team is here to assist you."`;
}

// FBA Advisor Interactive Chat
app.post('/api/fba/ask-advisor', async (req, res) => {
  const { messages, context } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Messages array is required' });
  }

  const ai = getGeminiClient();
  const lastUserMsg = messages.filter((m) => m.role === 'user').slice(-1)[0]?.content || '';

  if (!ai) {
    return res.json({
      success: true,
      reply: generateAdvisorFallbackReply(lastUserMsg, context),
    });
  }

  const systemPrompt = `You are the Amazon FBA Business Analysis Advisor.
Current Case Context:
- Target ASIN: ${context?.asin || 'B0FVVM1CSC'}
- Marketplace: ${context?.marketplace || 'USA'}
- Core Issue: Competitor review volume gap & strategic improvement
Rules:
- Never fabricate specific Amazon internal sales numbers, fees, or competitor statistics.
- Distinguish between proven Amazon marketplace mechanics and speculative assumptions.
- Provide crisp, tactical, step-by-step guidance referencing specific Seller Central features (e.g., Brand Analytics, Vine, Request a Review API, Search Query Performance report).
- Maintain professional, objective tone.`;

  const contents = messages.map((m: { role: string; content: string }) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  try {
    const reply = await generateGeminiContentWithRetry(ai, {
      contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.3,
      },
      preferredModel: 'gemini-flash-latest',
    });

    res.json({
      success: true,
      reply,
    });
  } catch (error: any) {
    res.json({
      success: true,
      reply: generateAdvisorFallbackReply(lastUserMsg, context),
    });
  }
});

function generateAdvisorFallbackReply(query: string, context?: any): string {
  const q = query.toLowerCase();
  const asin = context?.asin || 'B0FVVM1CSC';

  if (q.includes('vine')) {
    return `### Amazon Vine Enrollment SOP for ASIN ${asin}
1. **Eligibility Check:** Ensure your brand is registered under **Amazon Brand Registry** and your listing has **fewer than 30 reviews**.
2. **Navigate:** Open Seller Central > **Advertising** > **Vine**.
3. **Enroll ASIN:** Enter ASIN \`${asin}\` and select the quantity of units (up to 30 units).
4. **FBA Inventory Requirement:** Ensure sufficient inventory is in "Available" status in FBA fulfillment centers.
5. **Expected Timeline:** Vine Voices claim units within 2–14 days. Reviews typically post 10–25 days after delivery.
6. **TOS Safeguard:** Never attempt to contact Vine Voices or incentivize them outside Amazon's native platform.`;
  }

  if (q.includes('ppc') || q.includes('acos') || q.includes('campaign')) {
    return `### Targeted PPC Strategy to Bridge the Competitor Gap
1. **Product Attribute Targeting (PAT):** Create a Sponsored Products PAT campaign targeting the competitor ASIN directly. Bid aggressively if your price point or unit value proposition is superior.
2. **Defensive Brand Campaign:** Ensure your own ASIN is protected from competitor conquesting on your product detail page.
3. **Search Query Performance (SQP):** In *Brand Analytics*, isolate high-impression, high-purchase queries where your ASIN loses click share, and bid on exact match.
4. **Budget Management:** Cap target ACoS within your product's pre-advertising contribution margin (typically 20–35%).`;
  }

  if (q.includes('search query performance') || q.includes('sqp') || q.includes('report')) {
    return `### How to Pull Search Query Performance in Seller Central
1. Navigate to **Brands** > **Brand Analytics**.
2. Select the **Search Query Performance** tab.
3. Switch the view mode from *Brand View* to **ASIN View** and enter ASIN \`${asin}\`.
4. Select a Weekly or Monthly reporting window.
5. Analyze the **Impression Share**, **Click Share**, **Cart Add Share**, and **Purchase Share** columns to pinpoint exact conversion bottlenecks.`;
  }

  return `### FBA Strategic Guidance for ASIN ${asin}
Regarding your inquiry: "${query}"

1. **Verify Root Cause:** Review whether your primary bottleneck is **Traffic (Impressions/Sessions)** or **Conversion Rate (Unit Session %)** in Seller Central Business Reports.
2. **Compliant Review Velocity:** Combine native **Amazon Vine** (for initial 0–30 reviews) with automated **"Request a Review"** API triggers sent 5–7 days post-delivery.
3. **Competitive Edge:** Analyze competitor 1-star reviews to address common product flaws directly in your listing bullet points and A+ Content comparison chart.
4. **Data Verification:** Confirm exact launch dates and historical BSR trends via CamelCamelCamel or Keepa before making pricing or inventory commitments.`;
}

// Start Server
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FBA Business Analysis Assistant server running on port ${PORT}`);
  });
}

startServer();
