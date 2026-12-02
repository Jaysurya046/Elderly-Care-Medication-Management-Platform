import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/session';
import { enrolTotp, disableTotp, verifyAndEnableTotp } from '@/services/auth-service';
import { handleApiError } from '@/lib/api-error';
import { validateCsrfRequest } from '@/lib/csrf';

const totpActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('enrol'),
  }),
  z.object({
    action: z.literal('verify'),
    secret: z.string().min(1, 'TOTP secret is required.'),
    code: z.string().min(1, 'TOTP code is required.'),
  }),
  z.object({
    action: z.literal('disable'),
    password: z.string().min(1).optional(),
    code: z.string().min(1).optional(),
  }),
]);

export async function POST(request: NextRequest) {
  try {
    const csrf = validateCsrfRequest(request);
    if (!csrf.valid) {
      return NextResponse.json(
        { success: false, error: csrf.error },
        { status: csrf.status || 403 }
      );
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const rawBody = await request.json();
    const parsed = totpActionSchema.parse(rawBody);

    if (parsed.action === 'enrol') {
      const result = await enrolTotp(user.id);
      return NextResponse.json({ success: true, data: result });
    } else if (parsed.action === 'verify') {
      await verifyAndEnableTotp(user.id, parsed.secret, parsed.code);
      return NextResponse.json({ success: true, message: 'Two-factor authentication enabled successfully.' });
    } else if (parsed.action === 'disable') {
      if (!parsed.password && !parsed.code) {
        return NextResponse.json(
          { success: false, error: 'Current password or TOTP code is required to disable 2FA.' },
          { status: 400 }
        );
      }
      await disableTotp(user.id, { password: parsed.password, code: parsed.code });
      return NextResponse.json({ success: true, message: '2FA disabled.' });
    }

    return NextResponse.json({ success: false, error: 'Invalid action.' }, { status: 400 });
  } catch (error: any) {
    return handleApiError(error, request);
  }
}
