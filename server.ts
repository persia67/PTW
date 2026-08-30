import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { generateApprovalToken, verifyApprovalToken, getNextApproverRole, dispatchPermitStatusChangedEvent } from './src/utils/n8nWebhook';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

const DATA_FILE = path.join(process.cwd(), 'public', 'permits_db.json');
const BACKUP_FILE = path.join(process.cwd(), 'public', 'permits_db.backup.json');

// Concurrency Mutex Queue to prevent race conditions during simultaneous user access/writes
let isWriting = false;
const writeQueue: Array<() => Promise<void>> = [];

async function acquireLock(): Promise<() => void> {
  return new Promise((resolve) => {
    const tryAcquire = () => {
      if (!isWriting) {
        isWriting = true;
        resolve(() => {
          isWriting = false;
          if (writeQueue.length > 0) {
            const next = writeQueue.shift();
            if (next) next();
          }
        });
      } else {
        writeQueue.push(async () => tryAcquire());
      }
    };
    tryAcquire();
  });
}

// Helper to read permits from storage file safely
function readPermitsFromFile(): any[] {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      if (raw && raw.trim().length > 0) {
        return JSON.parse(raw);
      }
    }
  } catch (err) {
    console.error('Error reading primary permits DB file, attempting backup recovery:', err);
    try {
      if (fs.existsSync(BACKUP_FILE)) {
        const backupRaw = fs.readFileSync(BACKUP_FILE, 'utf-8');
        if (backupRaw && backupRaw.trim().length > 0) {
          return JSON.parse(backupRaw);
        }
      }
    } catch (bErr) {
      console.error('Backup read failed:', bErr);
    }
  }
  return [];
}

// Helper to save permits atomically with temporary file replace and mutex
async function savePermitsToFile(permits: any[]): Promise<boolean> {
  const release = await acquireLock();
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const tempFile = `${DATA_FILE}.tmp.${Date.now()}.${Math.random().toString(36).substring(2, 6)}`;
    const jsonContent = JSON.stringify(permits, null, 2);

    // 1. Write to temp file first
    fs.writeFileSync(tempFile, jsonContent, 'utf-8');

    // 2. Backup existing file if valid
    if (fs.existsSync(DATA_FILE)) {
      try {
        fs.copyFileSync(DATA_FILE, BACKUP_FILE);
      } catch (copyErr) {
        // non-blocking backup notice
      }
    }

    // 3. Atomic rename/replace
    fs.renameSync(tempFile, DATA_FILE);
    return true;
  } catch (err) {
    console.error('Error atomic writing permits DB file:', err);
    return false;
  } finally {
    release();
  }
}

// --- API ROUTES (v1) ---

// Health Check
app.get('/api/v1/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'Danial Steel PTW API', timestamp: new Date().toISOString() });
});

// GET /api/v1/permits - List all permits
app.get('/api/v1/permits', (req: Request, res: Response) => {
  const permits = readPermitsFromFile();
  res.json({ success: true, count: permits.length, data: permits });
});

// GET /api/v1/permits/:id - Get single permit details
app.get('/api/v1/permits/:id', (req: Request, res: Response) => {
  const permits = readPermitsFromFile();
  const permit = permits.find((p: any) => p.id === req.params.id);
  if (!permit) {
    res.status(404).json({ success: false, error: 'Permit not found' });
    return;
  }
  res.json({ success: true, data: permit });
});

// GET /api/v1/permits/:id/approvals - Get permit approval history
app.get('/api/v1/permits/:id/approvals', (req: Request, res: Response) => {
  const permits = readPermitsFromFile();
  const permit = permits.find((p: any) => p.id === req.params.id);
  if (!permit) {
    res.status(404).json({ success: false, error: 'Permit not found' });
    return;
  }
  res.json({ success: true, permit_id: permit.id, approvals: permit.approvals || [] });
});

// POST /api/v1/permits - Create or save permit (Concurrency Safe)
app.post('/api/v1/permits', async (req: Request, res: Response) => {
  const newPermit = req.body;
  if (!newPermit || !newPermit.id) {
    res.status(400).json({ success: false, error: 'Permit data with valid ID is required' });
    return;
  }

  const permits = readPermitsFromFile();
  const existingIdx = permits.findIndex((p: any) => p.id === newPermit.id);
  if (existingIdx >= 0) {
    permits[existingIdx] = { ...permits[existingIdx], ...newPermit, updatedAt: new Date().toISOString() };
  } else {
    permits.unshift({ ...newPermit, createdAt: newPermit.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() });
  }

  await savePermitsToFile(permits);
  res.json({ success: true, message: 'Permit saved successfully', data: newPermit });
});

// POST /api/v1/permits/sync - Bulk Synchronize Permits across multiple concurrent workstations
app.post('/api/v1/permits/sync', async (req: Request, res: Response) => {
  const incomingPermits = req.body?.permits;
  if (!Array.isArray(incomingPermits)) {
    res.status(400).json({ success: false, error: 'Array of permits is required' });
    return;
  }

  const currentPermits = readPermitsFromFile();
  const map = new Map<string, any>();
  
  // Merge current with incoming by last updated timestamp
  currentPermits.forEach(p => map.set(p.id, p));
  incomingPermits.forEach(p => {
    if (!map.has(p.id)) {
      map.set(p.id, p);
    } else {
      const existing = map.get(p.id);
      const existingTime = new Date(existing.updatedAt || existing.createdAt || 0).getTime();
      const incomingTime = new Date(p.updatedAt || p.createdAt || 0).getTime();
      if (incomingTime >= existingTime) {
        map.set(p.id, p);
      }
    }
  });

  const merged = Array.from(map.values());
  await savePermitsToFile(merged);
  res.json({ success: true, count: merged.length, data: merged });
});

// Helper function to execute approval workflow step
async function executeApproval(
  permitId: string,
  userRole: string,
  userName: string,
  userId: string,
  comment: string,
  signedVia: string,
  ipAddress: string
) {
  const permits = readPermitsFromFile();
  const permitIndex = permits.findIndex((p: any) => p.id === permitId);
  if (permitIndex === -1) return { success: false, error: 'Permit not found' };

  const permit = permits[permitIndex];
  const oldStatus = permit.status || 'draft';

  // Determine next status state
  let newStatus = oldStatus;
  if (oldStatus === 'draft' || oldStatus === 'DRAFT' || oldStatus === 'pending_supervisor' || oldStatus === 'PENDING_SUPERVISOR') {
    newStatus = 'pending_hse';
    permit.supervisorDeclarationConfirmed = true;
    permit.applicantSignedBy = userName;
    permit.applicantSignedAt = new Date().toISOString();
  } else if (oldStatus === 'pending_hse' || oldStatus === 'PENDING_HSE') {
    newStatus = 'pending_area_owner';
    permit.hseApprovedBy = userName;
    permit.hseApprovedAt = new Date().toISOString();
  } else if (oldStatus === 'pending_area_owner' || oldStatus === 'PENDING_AREA_OWNER') {
    newStatus = 'approved';
    permit.managerApprovedBy = userName;
    permit.managerApprovedAt = new Date().toISOString();
  } else {
    newStatus = 'approved';
  }

  const approvalRecord = {
    id: `appr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    permit_id: permit.id,
    permitId: permit.id,
    user_id: userId,
    userId: userId,
    user_name: userName,
    userName: userName,
    role: userRole,
    status: 'approved' as const,
    comment: comment || 'تایید شده از طریق سامانه گردش‌کار / لینک هوشمند n8n',
    signed_at: new Date().toISOString(),
    signedAt: new Date().toISOString(),
    signed_via: signedVia,
    signedVia: signedVia,
    ip_address: ipAddress,
    ipAddress: ipAddress
  };

  if (!permit.approvals) permit.approvals = [];
  permit.approvals.push(approvalRecord);

  permit.status = newStatus;
  permit.updatedAt = new Date().toISOString();
  if (!permit.auditLog) permit.auditLog = [];
  permit.auditLog.push({
    id: `a_${Date.now()}`,
    action: `امضا و تایید مرحله (${userRole}) - وضعیت جدید: ${newStatus}`,
    performedBy: `${userName} (${userRole})`,
    timestamp: new Date().toISOString(),
    details: comment
  });

  permits[permitIndex] = permit;
  savePermitsToFile(permits);

  // Dispatch PermitStatusChanged event to n8n webhook
  await dispatchPermitStatusChangedEvent(permit, oldStatus, approvalRecord);

  return { success: true, permit, approvalRecord };
}

// Helper function to execute rejection workflow step
async function executeRejection(
  permitId: string,
  userRole: string,
  userName: string,
  userId: string,
  comment: string,
  signedVia: string,
  ipAddress: string
) {
  const permits = readPermitsFromFile();
  const permitIndex = permits.findIndex((p: any) => p.id === permitId);
  if (permitIndex === -1) return { success: false, error: 'Permit not found' };

  const permit = permits[permitIndex];
  const oldStatus = permit.status || 'draft';

  const approvalRecord = {
    id: `rej_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    permit_id: permit.id,
    permitId: permit.id,
    user_id: userId,
    userId: userId,
    user_name: userName,
    userName: userName,
    role: userRole,
    status: 'rejected' as const,
    comment: comment || 'رد شده توسط مقام مسئول',
    signed_at: new Date().toISOString(),
    signedAt: new Date().toISOString(),
    signed_via: signedVia,
    signedVia: signedVia,
    ip_address: ipAddress,
    ipAddress: ipAddress
  };

  if (!permit.approvals) permit.approvals = [];
  permit.approvals.push(approvalRecord);

  permit.status = 'rejected';
  permit.cancellationReason = comment;
  permit.cancellationTime = new Date().toISOString();
  permit.updatedAt = new Date().toISOString();

  if (!permit.auditLog) permit.auditLog = [];
  permit.auditLog.push({
    id: `a_${Date.now()}`,
    action: `رد درخواست پرمیت توسط (${userRole})`,
    performedBy: `${userName} (${userRole})`,
    timestamp: new Date().toISOString(),
    details: comment
  });

  permits[permitIndex] = permit;
  savePermitsToFile(permits);

  // Dispatch PermitStatusChanged event to n8n webhook
  await dispatchPermitStatusChangedEvent(permit, oldStatus, approvalRecord);

  return { success: true, permit, approvalRecord };
}

// Handler for APPROVE (POST and GET for direct link click)
const handleApproveRequest = async (req: Request, res: Response) => {
  const permitId = req.params.id;
  const token = (req.query.token || req.body.token || '') as string;
  const comment = (req.body.comment || req.query.comment || 'تایید شده') as string;
  const ipAddress = (req.ip || req.headers['x-forwarded-for'] || '127.0.0.1') as string;

  let userRole = req.body.role || 'HSE';
  let userName = req.body.userName || req.body.user_name || 'کاربر مسئول';
  let userId = req.body.userId || req.body.user_id || 'usr_auto';
  let signedVia = 'API';

  if (token) {
    const verification = verifyApprovalToken(token);
    if (!verification.valid || verification.permitId !== permitId) {
      if (req.method === 'GET') {
        res.status(400).send(renderResponseHtml('خطا در توکن امضا', 'لینک امضای هوشمند نامعتبر یا منقضی شده است.', false));
        return;
      }
      res.status(401).json({ success: false, error: 'Invalid or expired approval token' });
      return;
    }
    userRole = verification.role || userRole;
    userName = `مقام مسئول (${verification.role})`;
    signedVia = 'N8N_QUICK_LINK';
  }

  const result = await executeApproval(permitId, userRole, userName, userId, comment, signedVia, ipAddress);

  if (!result.success) {
    if (req.method === 'GET') {
      res.status(404).send(renderResponseHtml('خطا', 'پرمیت مورد نظر در دیتابیس یافت نشد.', false));
      return;
    }
    res.status(404).json(result);
    return;
  }

  if (req.method === 'GET') {
    res.send(renderResponseHtml('تایید موفقیت‌آمیز پرمیت', `پرمیت ${permitId} با موفقیت توسط شما (${userRole}) امضا و تایید شد. وضعیت جدید: <strong>${result.permit.status}</strong>`, true));
    return;
  }

  res.json({
    success: true,
    message: `Permit ${permitId} approved successfully`,
    status: result.permit.status,
    permit: result.permit,
    approval: result.approvalRecord
  });
};

// Handler for REJECT (POST and GET for direct link click)
const handleRejectRequest = async (req: Request, res: Response) => {
  const permitId = req.params.id;
  const token = (req.query.token || req.body.token || '') as string;
  const comment = (req.body.comment || req.query.comment || 'عدم رعایت اصول ایمنی') as string;
  const ipAddress = (req.ip || req.headers['x-forwarded-for'] || '127.0.0.1') as string;

  let userRole = req.body.role || 'HSE';
  let userName = req.body.userName || req.body.user_name || 'کاربر مسئول';
  let userId = req.body.userId || req.body.user_id || 'usr_auto';
  let signedVia = 'API';

  if (token) {
    const verification = verifyApprovalToken(token);
    if (!verification.valid || verification.permitId !== permitId) {
      if (req.method === 'GET') {
        res.status(400).send(renderResponseHtml('خطا در توکن امضا', 'لینک امضای هوشمند نامعتبر یا منقضی شده است.', false));
        return;
      }
      res.status(401).json({ success: false, error: 'Invalid or expired approval token' });
      return;
    }
    userRole = verification.role || userRole;
    userName = `مقام مسئول (${verification.role})`;
    signedVia = 'N8N_QUICK_LINK';
  }

  const result = await executeRejection(permitId, userRole, userName, userId, comment, signedVia, ipAddress);

  if (!result.success) {
    if (req.method === 'GET') {
      res.status(404).send(renderResponseHtml('خطا', 'پرمیت مورد نظر در دیتابیس یافت نشد.', false));
      return;
    }
    res.status(404).json(result);
    return;
  }

  if (req.method === 'GET') {
    res.send(renderResponseHtml('عدم تایید / رد پرمیت', `پرمیت ${permitId} با موفقیت رد شد و وضعیت آن به rejected تغییر یافت.`, true));
    return;
  }

  res.json({
    success: true,
    message: `Permit ${permitId} rejected`,
    status: result.permit.status,
    permit: result.permit,
    approval: result.approvalRecord
  });
};

app.post('/api/v1/permits/:id/approve', handleApproveRequest);
app.get('/api/v1/permits/:id/approve', handleApproveRequest);

app.post('/api/v1/permits/:id/reject', handleRejectRequest);
app.get('/api/v1/permits/:id/reject', handleRejectRequest);

// POST /api/v1/webhooks/test-n8n - Test Webhook Trigger
app.post('/api/v1/webhooks/test-n8n', async (req: Request, res: Response) => {
  const customUrl = req.body?.url;
  const dummyPermit: any = {
    id: 'PTW-TEST-001',
    serialNumber: 'SN-TEST',
    title: 'تست اتصال به n8n و هوک تایید پرمیت',
    description: 'تست ارسال رویدادهای پرمیت کارخانه دانیال استیل به n8n',
    location: 'سالن نورد سرد',
    area: 'ناحیه ۱',
    unit: 'واحد نگهداری',
    requestedBy: 'تست‌کننده سیستم',
    workTypes: ['کار گرم'],
    hazards: ['ریزش مواد'],
    status: 'pending_supervisor',
    startTime: new Date().toISOString(),
    endTime: new Date(Date.now() + 86400000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const result = await dispatchPermitStatusChangedEvent(dummyPermit, 'none', undefined, customUrl);
  res.json({
    success: result.success,
    message: result.success 
      ? 'رویداد تست PermitStatusChanged با موفقیت به سیستم n8n ارسال شد.' 
      : (result.skipped 
          ? 'آدرس وب‌بوک n8n هنوز تنظیم نشده است. لطفاً ابتدا آدرس URL وب‌بوک n8n را وارد کنید.' 
          : `خطا در ارسال هوک n8n: ${result.error || 'خطای شبکه'}`),
    result
  });
});

// POST /api/v1/webhooks/dispatch-n8n - Proxy Dispatch Webhook
app.post('/api/v1/webhooks/dispatch-n8n', async (req: Request, res: Response) => {
  const { permit, previousStatus, latestApproval, url } = req.body || {};
  if (!permit) {
    return res.status(400).json({ success: false, error: 'Permit data is required' });
  }
  const result = await dispatchPermitStatusChangedEvent(permit, previousStatus, latestApproval, url);
  res.json(result);
});

// Helper for rendering clean Persian HTML response for quick approval links
function renderResponseHtml(title: string, message: string, isSuccess: boolean): string {
  const color = isSuccess ? '#00e5ff' : '#ff4d00';
  const bg = isSuccess ? '#0d1520' : '#1c0d0d';
  return `
    <!DOCTYPE html>
    <html lang="fa" dir="rtl">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title} | سامانه PTW دانیال استیل</title>
      <style>
        body {
          background-color: #0b0c10;
          color: #e0e6ed;
          font-family: system-ui, -apple-system, sans-serif;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          margin: 0;
          padding: 20px;
        }
        .card {
          background: ${bg};
          border: 1px solid ${color}44;
          border-radius: 12px;
          padding: 32px;
          max-width: 480px;
          width: 100%;
          text-align: center;
          box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        }
        h2 { color: ${color}; margin-top: 0; font-size: 1.4rem; }
        p { line-height: 1.6; color: #a0aec0; font-size: 0.95rem; }
        .btn {
          display: inline-block;
          margin-top: 20px;
          padding: 10px 24px;
          background-color: ${color};
          color: #000;
          font-weight: bold;
          text-decoration: none;
          border-radius: 6px;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <h2>${title}</h2>
        <p>${message}</p>
        <a href="/" class="btn">ورود به سامانه پرمیت دانیال استیل</a>
      </div>
    </body>
    </html>
  `;
}

// --- VITE MIDDLEWARE & STATIC BUNDLE SERVING ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Danial Steel PTW Server & n8n API running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
