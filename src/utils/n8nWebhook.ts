import { Permit, PermitApproval } from '../types';

export const DEFAULT_N8N_WEBHOOK_URL = (typeof process !== 'undefined' && process.env?.N8N_WEBHOOK_URL) || '';
export const SECRET_KEY = (typeof process !== 'undefined' && process.env?.APPROVAL_SECRET_KEY) || 'danial-steel-ptw-secret-key-2026';

/**
 * Checks if a webhook URL is genuinely configured (not empty and not a placeholder example)
 */
export function isN8nWebhookConfigured(url?: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.length < 10) return false;
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) return false;
  if (trimmed.includes('example.com') || trimmed.includes('localhost:999999')) return false;
  return true;
}

export function getN8nWebhookUrl(): string {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('ptw_n8n_webhook_url');
    if (stored && stored.trim() !== '') return stored.trim();
  }
  return DEFAULT_N8N_WEBHOOK_URL;
}

export function setN8nWebhookUrl(url: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('ptw_n8n_webhook_url', (url || '').trim());
  }
}

/**
 * Generates a signed token for quick single-click approval/rejection links (used by n8n messages)
 */
export function generateApprovalToken(permitId: string, role: string, action: 'approve' | 'reject'): string {
  const payload = `${permitId}:${role}:${action}:${SECRET_KEY}`;
  // Simple deterministic hash signature for browser/node compatibility
  let hash = 0;
  for (let i = 0; i < payload.length; i++) {
    const char = payload.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  const hex = Math.abs(hash).toString(16).padStart(8, '0');
  const b64 = typeof btoa !== 'undefined' 
    ? btoa(`${permitId}|${role}|${action}|${hex}`).replace(/=/g, '')
    : Buffer.from(`${permitId}|${role}|${action}|${hex}`).toString('base64').replace(/=/g, '');
  return b64;
}

/**
 * Verifies a signed approval token
 */
export function verifyApprovalToken(token: string): { valid: boolean; permitId?: string; role?: string; action?: 'approve' | 'reject' } {
  try {
    const decoded = typeof atob !== 'undefined'
      ? atob(token)
      : Buffer.from(token, 'base64').toString('utf8');
    const [permitId, role, action, hex] = decoded.split('|');
    if (!permitId || !role || !action || !hex) return { valid: false };

    const expectedToken = generateApprovalToken(permitId, role, action as 'approve' | 'reject');
    if (token === expectedToken) {
      return { valid: true, permitId, role, action: action as 'approve' | 'reject' };
    }
    return { valid: false };
  } catch {
    return { valid: false };
  }
}

/**
 * Returns the next required approver role based on current workflow status
 */
export function getNextApproverRole(status: string): string {
  switch (status) {
    case 'draft':
    case 'DRAFT':
      return 'SUPERVISOR';
    case 'pending_supervisor':
    case 'PENDING_SUPERVISOR':
      return 'SUPERVISOR';
    case 'pending_hse':
    case 'PENDING_HSE':
      return 'HSE';
    case 'pending_area_owner':
    case 'PENDING_AREA_OWNER':
      return 'AREA_OWNER';
    default:
      return 'NONE';
  }
}

/**
 * Event Listener & Webhook Dispatcher: PermitStatusChanged
 * Emits JSON payload to n8n webhook URL whenever permit status updates or is created
 */
export async function dispatchPermitStatusChangedEvent(
  permit: Permit,
  previousStatus?: string,
  latestApproval?: PermitApproval,
  targetWebhookUrl?: string
): Promise<{ success: boolean; skipped?: boolean; status?: number; error?: string }> {
  const webhookUrl = targetWebhookUrl || getN8nWebhookUrl();

  // If webhook is not configured or uses placeholder example, safely skip
  if (!isN8nWebhookConfigured(webhookUrl)) {
    return { 
      success: false, 
      skipped: true, 
      error: 'آدرس وب‌بوک n8n تنظیم نشده است.' 
    };
  }

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : (process.env.APP_URL || 'http://localhost:3000');

  const nextRole = getNextApproverRole(permit.status);
  const approveToken = generateApprovalToken(permit.id, nextRole, 'approve');
  const rejectToken = generateApprovalToken(permit.id, nextRole, 'reject');

  const eventPayload = {
    event: 'PermitStatusChanged',
    event_id: `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
    current_status: permit.status,
    previous_status: previousStatus || 'none',
    next_approver_role: nextRole,
    permit: {
      id: permit.id,
      serialNumber: permit.serialNumber || permit.id,
      formCode: permit.formCode || 'F-HS-04-00',
      title: permit.title,
      description: permit.description,
      location: permit.location,
      area: permit.area || 'ناحیه صنعتی',
      unit: permit.unit || 'واحد تولید',
      companyName: permit.companyName || 'گروه صنعتی دانیال استیل',
      requestedBy: permit.requestedBy,
      applicantDepartment: permit.applicantDepartment,
      workTypes: permit.workTypes,
      hazards: permit.hazards,
      status: permit.status,
      startTime: permit.startTime,
      endTime: permit.endTime,
      createdAt: permit.createdAt,
      updatedAt: permit.updatedAt,
    },
    latest_approval: latestApproval ? {
      id: latestApproval.id,
      user_id: latestApproval.userId,
      user_name: latestApproval.userName,
      role: latestApproval.role,
      status: latestApproval.status,
      comment: latestApproval.comment,
      signed_at: latestApproval.signedAt,
      signed_via: latestApproval.signedVia,
    } : null,
    approval_urls: {
      approve_url: `${baseUrl}/api/v1/permits/${permit.id}/approve?token=${approveToken}`,
      reject_url: `${baseUrl}/api/v1/permits/${permit.id}/reject?token=${rejectToken}`,
      web_view_url: `${baseUrl}/?permitId=${permit.id}&token=${approveToken}`,
    }
  };

  try {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 6000) : null;

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-PTW-Event': 'PermitStatusChanged',
        'X-PTW-Permit-ID': permit.id,
      },
      body: JSON.stringify(eventPayload),
      signal: controller?.signal,
    });

    if (timeoutId) clearTimeout(timeoutId);

    if (response.ok) {
      return { success: true, status: response.status };
    } else {
      return { success: false, status: response.status, error: `HTTP ${response.status}` };
    }
  } catch (err: any) {
    // Graceful error capture without breaking UI execution
    return { success: false, error: err?.message || 'ارتباط با سرور n8n برقرار نشد' };
  }
}

