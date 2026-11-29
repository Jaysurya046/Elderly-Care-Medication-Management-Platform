import * as React from 'react';
import { prisma, Role } from '@elder-care/db';
import { getCurrentUser } from '@/lib/session';
import { recordAuditLog } from '@/lib/audit';
import { AlertTriangle, Phone, MapPin, Heart, Shield } from 'lucide-react';
import { PrintButton } from './print-button';

interface EmergencyCardPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ code?: string }>;
}

export default async function EmergencyCardPage({ params, searchParams }: EmergencyCardPageProps) {
  const { id } = await params;
  const { code } = await searchParams;

  const currentUser = await getCurrentUser();

  // Verify access:
  // Option A: Active signed-in member with view_medications scope or OWNER/CAREGIVER
  let hasAccess = false;
  let actorUserId: string | null = null;
  let actorMembershipId: string | null = null;

  if (currentUser) {
    const membership = await prisma.membership.findFirst({
      where: {
        profileId: id,
        userId: currentUser.id,
        status: 'ACTIVE',
      },
    });

    if (membership) {
      const isOwnerOrCaregiver = membership.role === Role.OWNER || membership.role === Role.CAREGIVER;
      const scopes = (membership.scopes as any) || {};
      const hasViewMedScope = Array.isArray(scopes)
        ? scopes.includes('view_medications')
        : Boolean(scopes.view_medications);

      if (isOwnerOrCaregiver || hasViewMedScope) {
        hasAccess = true;
        actorUserId = currentUser.id;
        actorMembershipId = membership.id;
      }
    }
  }

  // Option B: Valid emergency code
  if (!hasAccess && code) {
    const targetProfile = await prisma.careProfile.findUnique({
      where: { id },
      select: { emergencyCode: true },
    });

    if (
      targetProfile?.emergencyCode &&
      targetProfile.emergencyCode.trim().toUpperCase() === code.trim().toUpperCase()
    ) {
      hasAccess = true;
    }
  }

  // Access denied: render generic error without exposing ANY PHI
  if (!hasAccess) {
    return (
      <div className="min-h-screen ledger-paper flex items-center justify-center px-4 py-12 text-[#1E1B18]">
        <div className="max-w-md w-full bg-[#FAF6EC] rounded-[3px] border-2 border-[#2C2621] p-8 text-center">
          <div className="w-14 h-14 border border-[#A63A1E] bg-[#FAF0EC] text-[#A63A1E] rounded-[3px] flex items-center justify-center mx-auto mb-5">
            <AlertTriangle className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="font-editorial text-2xl font-bold text-[#1E1B18] mb-2">Access Denied</h1>
          <p className="text-[#575046] mb-6 text-sm leading-relaxed">
            Access to this emergency medical profile is protected. Provide a valid 8-character
            emergency code or sign in with an authorized care circle account.
          </p>
          <form method="GET" action={`/profiles/${id}/emergency`} className="space-y-4">
            <div>
              <label
                htmlFor="code"
                className="block text-xs font-bold text-[#1E1B18] uppercase tracking-wider mb-1.5 text-left"
              >
                Emergency Code
              </label>
              <input
                type="text"
                id="code"
                name="code"
                placeholder="Enter 8-character Code"
                className="w-full px-4 py-3 border border-[#8C806E] bg-[#FBF8F1] rounded-[3px] font-ledger-mono text-center tracking-widest text-lg uppercase text-[#1E1B18] focus:border-[#1B4332] focus:outline-none min-h-[48px]"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-[#A63A1E] hover:bg-[#8C2F17] text-[#FBF8F1] border border-[#7A2712] font-bold rounded-[4px] text-base transition-colors min-h-[48px]"
            >
              Verify &amp; View Card
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Record mandatory Section 8 audit log
  await recordAuditLog({
    profileId: id,
    actorUserId,
    actorMembershipId,
    action: 'EMERGENCY_CARD:VIEW',
    entityType: 'CareProfile',
    entityId: id,
    metadata: { accessMethod: currentUser ? 'AUTHENTICATED_SESSION' : 'EMERGENCY_CODE' },
  });

  // Query real data from database
  const profile = await prisma.careProfile.findUnique({
    where: { id },
  });

  if (!profile) {
    return (
      <div className="min-h-screen ledger-paper flex items-center justify-center px-4 py-16 text-center">
        <h1 className="font-editorial text-2xl font-bold text-[#1E1B18]">Record Not Found</h1>
      </div>
    );
  }

  const [emergencyContacts, medications] = await Promise.all([
    prisma.emergencyContact.findMany({
      where: { profileId: id },
      orderBy: [{ isPrimary: 'desc' }, { createdAt: 'asc' }],
    }),
    prisma.medication.findMany({
      where: { profileId: id, isActive: true },
      include: { schedules: true },
      orderBy: [{ criticality: 'desc' }, { name: 'asc' }],
    }),
  ]);

  const birthDate = profile.dateOfBirth ? new Date(profile.dateOfBirth) : null;
  const age = birthDate
    ? Math.floor((Date.now() - birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000))
    : null;

  return (
    <div className="min-h-screen ledger-paper text-[#1E1B18] py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Top Action Bar (hidden when printing) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-4 mb-6 p-4 bg-[#FAF6EC] rounded-[3px] border border-[#2C2621]">
          <div>
            <span className="font-ledger-mono text-xs font-bold text-[#A63A1E] uppercase tracking-wider">
              Verified Emergency Record
            </span>
            <p className="text-sm text-[#575046] mt-0.5">
              Keep a physical copy in the wallet, refrigerator, or bedside folio.
            </p>
          </div>
          <PrintButton />
        </div>

        {/* Printable Emergency Card Folio Sheet */}
        <div className="emergency-card-container bg-[#FBF8F1] rounded-[3px] border-2 border-[#1E1B18] p-6 sm:p-8">
          {/* Card Header */}
          <div className="border-b-2 border-[#1E1B18] pb-6 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 font-ledger-mono text-[#A63A1E] font-bold text-xs sm:text-sm uppercase tracking-widest mb-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>EMERGENCY MEDICAL INFORMATION</span>
              </div>
              <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1E1B18]">
                {profile.displayName}
              </h1>
              {birthDate && (
                <p className="text-base sm:text-lg font-semibold text-[#575046] mt-1 font-ledger-mono">
                  DOB: {birthDate.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                  {age !== null && ` (Age ${age})`}
                </p>
              )}
            </div>
            <div className="sm:border-l sm:border-[#2C2621] sm:pl-6 text-left sm:text-right">
              <span className="font-ledger-mono text-xs font-bold text-[#575046] uppercase tracking-wider block">
                Blood Group
              </span>
              <div className="font-ledger-mono text-4xl font-bold text-[#A63A1E] mt-0.5">
                {profile.bloodType || 'NOT SPECIFIED'}
              </div>
            </div>
          </div>

          {/* Critical Alerts Row: Allergies & Conditions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="bg-[#FAF0EC] border border-[#A63A1E] rounded-[3px] p-5">
              <span className="font-ledger-mono text-xs font-bold text-[#8E2D14] uppercase tracking-wide flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                ALLERGIES (DO NOT ADMINISTER)
              </span>
              <p className="font-editorial text-2xl font-bold text-[#5C1A0B] mt-2">
                {profile.allergies || 'No documented allergies'}
              </p>
            </div>

            <div className="bg-[#FAF4E4] border border-[#7D4A10] rounded-[3px] p-5">
              <span className="font-ledger-mono text-xs font-bold text-[#6E410C] uppercase tracking-wide flex items-center gap-2">
                <Heart className="w-4 h-4" aria-hidden="true" />
                CHRONIC CONDITIONS
              </span>
              <p className="font-editorial text-xl font-bold text-[#3D2306] mt-2">
                {profile.conditions || 'None reported'}
              </p>
            </div>
          </div>

          {/* Current Medications Table */}
          <div className="mb-8">
            <h2 className="font-editorial text-2xl font-bold text-[#1E1B18] border-b border-[#2C2621] pb-2 mb-4">
              Active Medications
            </h2>
            {medications.length === 0 ? (
              <p className="text-[#575046] italic">No active medications registered.</p>
            ) : (
              <div className="divide-y divide-[#D2C8B4] border border-[#2C2621] rounded-[3px] bg-[#FAF6EC]">
                {medications.map((med) => {
                  const timings = med.schedules
                    .flatMap((s) => (Array.isArray(s.timesOfDay) ? (s.timesOfDay as string[]) : []))
                    .join(', ');
                  return (
                    <div
                      key={med.id}
                      className={`p-4 flex items-center justify-between gap-4 ${
                        med.criticality === 'CRITICAL' ? 'bg-[#FAF0EC]' : ''
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-editorial text-xl font-bold text-[#1E1B18]">
                            {med.name} {med.strength}
                          </span>
                          {med.criticality === 'CRITICAL' && (
                            <span className="px-2 py-0.5 rounded-[2px] font-ledger-mono text-xs font-bold bg-[#9E3219] text-[#FBF8F1] uppercase">
                              Critical
                            </span>
                          )}
                        </div>
                        <p className="font-ledger-mono text-sm text-[#575046] mt-1">
                          {timings ? `Schedule: ${timings}` : med.instructions || 'Daily'} · {med.form}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Emergency Contacts & Hospital */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-[#2C2621] pt-6">
            <div>
              <h3 className="font-editorial text-lg font-bold text-[#1E1B18] mb-2.5 flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#1B4332]" aria-hidden="true" />
                <span>Emergency Caregiver Contacts</span>
              </h3>
              {emergencyContacts.length === 0 ? (
                <p className="text-[#575046] italic">No emergency contacts registered.</p>
              ) : (
                <div className="space-y-3">
                  {emergencyContacts.map((contact) => (
                    <div key={contact.id}>
                      <p className="text-lg font-bold text-[#1E1B18]">
                        {contact.name} ({contact.relationship})
                        {contact.isPrimary && (
                          <span className="ml-2 font-ledger-mono text-xs font-bold px-2 py-0.5 bg-[#E7F0EA] text-[#1B4332] border border-[#9BB9A7] rounded-[2px]">
                            Primary
                          </span>
                        )}
                      </p>
                      <p className="font-ledger-mono text-base font-bold text-[#1B4332]">
                        {contact.phoneNumber}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="font-editorial text-lg font-bold text-[#1E1B18] mb-2.5 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#A63A1E]" aria-hidden="true" />
                <span>Doctor &amp; Hospital</span>
              </h3>
              <p className="text-lg font-bold text-[#1E1B18]">
                {profile.primaryDoctorName || 'Not specified'}
              </p>
              <p className="text-base text-[#3D3730]">
                {profile.preferredHospital || 'Not specified'}
              </p>
            </div>
          </div>

          {/* Footer with Verification Code */}
          <div className="mt-8 pt-4 border-t border-[#D2C8B4] flex flex-col sm:flex-row items-center justify-between font-ledger-mono text-xs text-[#575046] gap-2">
            <span>Record ID: {profile.id.slice(0, 8)} · ElderCare Verified</span>
            <span>Printed from eldercare.local · Revocable by Elder Owner</span>
          </div>
        </div>
      </div>
    </div>
  );
}
