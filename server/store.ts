import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { FBACaseContext, AuditItem, MissingMetricItem, RecommendationStep, RiskVerificationItem, FreeAuditSummary, AuditRecord } from '../src/types';
import { generateCustomDiagnostic } from '../src/data/fbaCaseData';

const JWT_SECRET = process.env.JWT_SECRET || 'fba-master-secret-key-2026';
const DB_FILE_PATH = path.resolve(process.cwd(), 'fba_database.json');

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'client' | 'admin';
  createdAt: string;
}

export interface StoredPayment {
  id: string;
  auditId: string;
  userId: string;
  amount: number;
  currency: string;
  method: string;
  transactionId: string;
  accountNumber?: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
  createdAt: string;
}

interface DatabaseSchema {
  users: StoredUser[];
  audits: AuditRecord[];
  payments: StoredPayment[];
}

// In-memory cache loaded from / saved to disk
let db: DatabaseSchema = {
  users: [],
  audits: [],
  payments: [],
};

// Initialize DB from disk or seed
function initDB() {
  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const data = fs.readFileSync(DB_FILE_PATH, 'utf-8');
      db = JSON.parse(data);
      if (!Array.isArray(db.users)) db.users = [];
      if (!Array.isArray(db.audits)) db.audits = [];
      if (!Array.isArray(db.payments)) db.payments = [];
    } else {
      saveDB();
    }
  } catch (err) {
    console.error('Error initializing database:', err);
    db = { users: [], audits: [], payments: [] };
  }
}

function saveDB() {
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save database file:', err);
  }
}

initDB();

// Auth Helpers
export function generateToken(user: StoredUser): string {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
}

export function verifyToken(token: string): { id: string; email: string; name: string; role: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as any;
  } catch {
    return null;
  }
}

export async function registerUser(name: string, email: string, password: string): Promise<{ user: StoredUser; token: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  
  const existing = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (existing) {
    throw new Error('An account with this email already exists.');
  }

  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const newUser: StoredUser = {
    id: 'usr_' + Math.random().toString(36).substring(2, 9) + Date.now().toString(36),
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'client',
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  saveDB();

  const token = generateToken(newUser);
  return { user: newUser, token };
}

export async function loginUser(email: string, password: string): Promise<{ user: StoredUser; token: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (!user) {
    throw new Error('Invalid email or password.');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new Error('Invalid email or password.');
  }

  const token = generateToken(user);
  return { user, token };
}

export function getUserById(id: string): StoredUser | null {
  return db.users.find((u) => u.id === id) || null;
}

// Generate high-level free summary from case context and diagnostic
export function buildFreeAuditSummary(
  caseContext: FBACaseContext,
  diagnostic: {
    causes: AuditItem[];
    missingMetrics: MissingMetricItem[];
    recommendations: RecommendationStep[];
    risks: RiskVerificationItem[];
  }
): FreeAuditSummary {
  const highLevelCauses = diagnostic.causes.slice(0, 3).map((c) => c.title);
  const keyMissingReports = diagnostic.missingMetrics.slice(0, 3).map((m) => m.metricName);
  const highLevelRecommendations = diagnostic.recommendations.slice(0, 2).map((r) => r.title);
  const majorRisks = diagnostic.risks.slice(0, 2).map((rk) => rk.title);

  let overallStatus: FreeAuditSummary['overallStatus'] = 'Needs Attention';
  if (diagnostic.risks.some((r) => r.severity === 'CRITICAL_TOS')) {
    overallStatus = 'Critical Optimization Required';
  } else if (diagnostic.causes.length > 2) {
    overallStatus = 'Needs Attention';
  } else {
    overallStatus = 'High Potential';
  }

  const executiveTakeaway = `Initial diagnostic for ASIN ${caseContext.asin || 'Listing'} indicates ${diagnostic.causes.length} primary operational/conversion bottlenecks and ${diagnostic.missingMetrics.length} unverified Seller Central metrics. Full 4-pillar resolution SOP and risk guardrails are compiled in the Full Audit Report.`;

  return {
    highLevelCauses,
    keyMissingReports,
    highLevelRecommendations,
    majorRisks,
    overallStatus,
    completionScore: 68,
    executiveTakeaway,
  };
}

// Audit Management
export function createAuditForUser(userId: string, caseContext: FBACaseContext): AuditRecord {
  const diagnostic = generateCustomDiagnostic(caseContext);
  const freeSummary = buildFreeAuditSummary(caseContext, diagnostic);

  const auditId = 'aud_' + Math.random().toString(36).substring(2, 9) + Date.now().toString(36);

  const newAudit: AuditRecord = {
    id: auditId,
    userId,
    asin: caseContext.asin?.trim() || '',
    marketplace: caseContext.marketplace || 'USA',
    category: caseContext.category || 'General',
    customerProblem: caseContext.customerProblem?.trim() || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'completed',
    isPaid: false,
    priceBDT: 299,
    freeSummary,
    fullAudit: {
      causes: diagnostic.causes,
      missingMetrics: diagnostic.missingMetrics,
      recommendations: diagnostic.recommendations,
      risks: diagnostic.risks,
    },
  };

  db.audits.unshift(newAudit);
  saveDB();

  return newAudit;
}

export function getUserAudits(userId: string): AuditRecord[] {
  return db.audits
    .filter((a) => a.userId === userId)
    .map((a) => {
      // If not paid, sanitize fullAudit data for security
      if (!a.isPaid) {
        return {
          ...a,
          fullAudit: undefined,
        };
      }
      return a;
    });
}

export function getAuditById(auditId: string, userId: string): AuditRecord | null {
  const audit = db.audits.find((a) => a.id === auditId && a.userId === userId);
  if (!audit) return null;

  if (!audit.isPaid) {
    return {
      ...audit,
      fullAudit: undefined,
    };
  }

  return audit;
}

// Payment Verification
export function verifyAndUnlockAudit(
  auditId: string,
  userId: string,
  paymentDetails: {
    method: 'bKash' | 'Nagad' | 'Card' | 'SSLCommerz';
    transactionId: string;
    accountNumber?: string;
  }
): AuditRecord {
  const auditIndex = db.audits.findIndex((a) => a.id === auditId && a.userId === userId);
  if (auditIndex === -1) {
    throw new Error('Audit not found or access unauthorized.');
  }

  const audit = db.audits[auditIndex];

  if (!paymentDetails.transactionId || paymentDetails.transactionId.trim().length < 4) {
    throw new Error('Invalid transaction ID. Please enter a valid payment transaction ID.');
  }

  const paymentRecord: StoredPayment = {
    id: 'pay_' + Math.random().toString(36).substring(2, 9) + Date.now().toString(36),
    auditId,
    userId,
    amount: 299,
    currency: 'BDT',
    method: paymentDetails.method,
    transactionId: paymentDetails.transactionId.trim().toUpperCase(),
    accountNumber: paymentDetails.accountNumber,
    status: 'COMPLETED',
    createdAt: new Date().toISOString(),
  };

  db.payments.push(paymentRecord);

  // Unlock full audit
  audit.isPaid = true;
  audit.paidAt = new Date().toISOString();
  audit.paymentTransactionId = paymentDetails.transactionId.trim().toUpperCase();
  audit.paymentMethod = paymentDetails.method;
  audit.updatedAt = new Date().toISOString();

  // Re-generate diagnostic to ensure complete structure exists
  if (!audit.fullAudit) {
    const diagnostic = generateCustomDiagnostic({
      asin: audit.asin,
      marketplace: audit.marketplace,
      category: audit.category,
      customerProblem: audit.customerProblem,
    });
    audit.fullAudit = diagnostic;
  }

  db.audits[auditIndex] = audit;
  saveDB();

  return audit;
}
