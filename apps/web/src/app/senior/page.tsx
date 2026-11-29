'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Clock,
  Sun,
  Sunset,
  Moon,
  Coffee,
  AlertCircle,
  Settings2,
  WifiOff,
  LogOut,
  RefreshCw,
  Lock,
} from 'lucide-react';
import { Badge, ReadAloudButton } from '@elder-care/ui';
import {
  syncOfflineQueueItems,
  loadOfflineQueue,
  saveOfflineQueue,
  QueuedOfflineAction,
} from '@/lib/offline-queue';
import { useTranslation, LanguageSelector } from '@/lib/i18n';

interface DoseItem {
  id: string;
  name: string;
  strength: string;
  instructions: string;
  timeStr: string;
  block: 'MORNING' | 'AFTERNOON' | 'EVENING' | 'BEDTIME';
  status: 'PENDING' | 'TAKEN' | 'SNOOZED' | 'SKIPPED' | 'MISSED' | 'LATE_TAKEN';
  isNextDue?: boolean;
}

interface QueuedAction {
  profileId: string;
  doseId: string;
  action: 'TAKE' | 'SNOOZE' | 'SKIP';
  skipReason?: string;
  queuedAt: string;
}

export default function SeniorModePage() {
  const router = useRouter();

  // Profile & session state
  const [profileId, setProfileId] = React.useState<string | null>(null);
  const [membershipId, setMembershipId] = React.useState<string | null>(null);
  const [elderName, setElderName] = React.useState<string>('Kamala Devi');
  const [loading, setLoading] = React.useState(true);
  const [doses, setDoses] = React.useState<DoseItem[]>([]);

  // Accessibility & Display state
  const [textSize, setTextSize] = React.useState<'normal' | 'large' | 'xlarge'>('normal');
  const [highContrast, setHighContrast] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState('');
  const [errorMessage, setErrorMessage] = React.useState('');

  // Skip modal state
  const [skipModalDoseId, setSkipModalDoseId] = React.useState<string | null>(null);
  const [skipReason, setSkipReason] = React.useState('');
  const [submittingAction, setSubmittingAction] = React.useState(false);

  // Passcode exit modal state
  const [exitModalOpen, setExitModalOpen] = React.useState(false);
  const [passcode, setPasscode] = React.useState('');
  const [passcodeError, setPasscodeError] = React.useState('');
  const [verifyingPasscode, setVerifyingPasscode] = React.useState(false);

  // Offline handling
  const [isOffline, setIsOffline] = React.useState(false);
  const [queuedCount, setQueuedCount] = React.useState(0);

  // Detect time block from Date in profile timezone
  const getTimeBlock = (date: Date, timeZone: string = 'Asia/Kolkata'): 'MORNING' | 'AFTERNOON' | 'EVENING' | 'BEDTIME' => {
    const hourStr = new Intl.DateTimeFormat('en-US', { hour: 'numeric', hour12: false, timeZone }).format(date);
    const hours = parseInt(hourStr, 10);
    if (hours >= 5 && hours < 12) return 'MORNING';
    if (hours >= 12 && hours < 17) return 'AFTERNOON';
    if (hours >= 17 && hours < 21) return 'EVENING';
    return 'BEDTIME';
  };

  const { t } = useTranslation();

  // High Contrast mode toggle (WCAG AAA >= 7:1)
  React.useEffect(() => {
    document.documentElement.setAttribute('data-high-contrast', String(highContrast));
    if (highContrast) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }
  }, [highContrast]);

  // Root font-size scaling for text size
  React.useEffect(() => {
    document.documentElement.setAttribute('data-text-size', textSize);
    document.body.classList.remove('text-large', 'text-xlarge');
    if (textSize === 'large') document.body.classList.add('text-large');
    if (textSize === 'xlarge') document.body.classList.add('text-xlarge');
  }, [textSize]);

  // Load offline queue count
  const updateQueueCount = () => {
    const q = loadOfflineQueue();
    setQueuedCount(q.length);
  };

  // Synchronize offline queued actions with drop-on-409 and clientActionIds
  const syncOfflineQueue = React.useCallback(async () => {
    try {
      const queue = loadOfflineQueue();
      if (!Array.isArray(queue) || queue.length === 0) return;

      setStatusMessage(`Syncing ${queue.length} offline actions...`);

      const result = await syncOfflineQueueItems(queue);

      saveOfflineQueue(result.remainingQueue);
      setQueuedCount(result.remainingQueue.length);

      if (result.remainingQueue.length === 0) {
        setStatusMessage('All offline medication actions synchronized successfully.');
      } else {
        setStatusMessage(`Synced ${result.successful} actions. ${result.remainingQueue.length} remaining.`);
      }
    } catch {
      // ignore parse errors
    }
  }, []);

  // Online / Offline listeners
  React.useEffect(() => {
    setIsOffline(typeof navigator !== 'undefined' ? !navigator.onLine : false);
    updateQueueCount();

    const handleOnline = () => {
      setIsOffline(false);
      setStatusMessage('Internet connection restored. Synchronizing offline actions...');
      syncOfflineQueue();
    };

    const handleOffline = () => {
      setIsOffline(true);
      setStatusMessage('You are offline. Actions will be saved safely on this device and synced when connected.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [syncOfflineQueue]);

  // Fetch real profile & doses
  const loadData = React.useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage('');

      // 1. Get current session and profile info
      const meRes = await fetch('/api/auth/me');
      if (!meRes.ok) {
        if (meRes.status === 401) {
          router.push('/login?redirect=/senior');
          return;
        }
        throw new Error('Failed to load user profile');
      }

      const meData = await meRes.json();
      const firstMembership = meData.memberships?.[0];
      const activeProfile = firstMembership?.profile || firstMembership?.careProfile;
      if (!firstMembership || !activeProfile) {
        setErrorMessage('No active care profile found for this account.');
        setLoading(false);
        return;
      }

      const activeProfileId = activeProfile.id;
      const profileTimezone = activeProfile.timezone || 'Asia/Kolkata';
      setProfileId(activeProfileId);
      setMembershipId(firstMembership.id);
      setElderName(activeProfile.displayName || activeProfile.elderName || 'Senior');

      // 2. Fetch real doses for today in profile timezone
      const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: profileTimezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
      const todayDateStr = formatter.format(new Date()); // YYYY-MM-DD
      const startOfDay = new Date(`${todayDateStr}T00:00:00.000Z`).toISOString();
      const endOfDay = new Date(`${todayDateStr}T23:59:59.999Z`).toISOString();

      const dosesRes = await fetch(
        `/api/profiles/${activeProfileId}/doses?startDate=${encodeURIComponent(startOfDay)}&endDate=${encodeURIComponent(endOfDay)}`
      );

      if (dosesRes.ok) {
        const dosesData = await dosesRes.json();
        const mappedDoses: DoseItem[] = (dosesData.data || []).map((d: any) => {
          const sched = new Date(d.scheduledAt);
          const med = d.schedule?.medication || d.medication;
          return {
            id: d.id,
            name: med?.name || 'Medication',
            strength: med?.strength || '',
            instructions: med?.instructions || 'Take as prescribed',
            timeStr: new Intl.DateTimeFormat('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              timeZone: profileTimezone,
            }).format(sched),
            block: getTimeBlock(sched, profileTimezone),
            status: d.status,
          };
        });

        // Set next due flag on first pending or snoozed dose
        let foundNext = false;
        for (const dose of mappedDoses) {
          if (!foundNext && (dose.status === 'PENDING' || dose.status === 'SNOOZED')) {
            dose.isNextDue = true;
            foundNext = true;
          }
        }

        setDoses(mappedDoses);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error loading doses.');
    } finally {
      setLoading(false);
    }
  }, [router]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  // Queue offline action with clientActionId
  const queueOfflineAction = (doseId: string, action: 'TAKE' | 'SNOOZE' | 'SKIP', reason?: string) => {
    if (!profileId) return;
    try {
      const q = loadOfflineQueue();
      const clientActionId = (typeof crypto !== 'undefined' && crypto.randomUUID)
        ? crypto.randomUUID()
        : `client_act_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

      q.push({
        clientActionId,
        profileId,
        doseId,
        action,
        skipReason: reason,
        timestamp: new Date().toISOString(),
      });
      saveOfflineQueue(q);
      setQueuedCount(q.length);
    } catch {
      // ignore
    }
  };

  // 3-Tap: Handle TAKE
  const handleTakeDose = async (doseId: string) => {
    if (isOffline) {
      queueOfflineAction(doseId, 'TAKE');
      setDoses((prev) =>
        prev.map((d) => (d.id === doseId ? { ...d, status: 'TAKEN', isNextDue: false } : d))
      );
      setStatusMessage('Offline: Medicine recorded as taken. Will sync when back online.');
      return;
    }

    if (!profileId) return;
    setSubmittingAction(true);
    setErrorMessage('');
    try {
      const res = await fetch(`/api/profiles/${profileId}/doses/${doseId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'TAKE' }),
      });

      const data = await res.json();
      if (res.status === 409) {
        const actorName = data.actorName || data.actor || data.message || 'another caregiver';
        setErrorMessage(`Already recorded by ${actorName}.`);
        await loadData();
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || 'Failed to record dose.');
      }

      setStatusMessage('Good job! Medicine marked as taken.');
      await loadData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Could not record dose.');
    } finally {
      setSubmittingAction(false);
    }
  };

  // 3-Tap: Handle SNOOZE
  const handleSnoozeDose = async (doseId: string) => {
    if (isOffline) {
      queueOfflineAction(doseId, 'SNOOZE');
      setDoses((prev) =>
        prev.map((d) => (d.id === doseId ? { ...d, status: 'SNOOZED', isNextDue: false } : d))
      );
      setStatusMessage('Offline: Reminder snoozed for 15 minutes.');
      return;
    }

    if (!profileId) return;
    setSubmittingAction(true);
    setErrorMessage('');
    try {
      const res = await fetch(`/api/profiles/${profileId}/doses/${doseId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'SNOOZE' }),
      });

      const data = await res.json();
      if (res.status === 409) {
        const actorName = data.actorName || data.actor || data.message || 'another caregiver';
        setErrorMessage(`Already recorded by ${actorName}.`);
        await loadData();
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || 'Failed to snooze dose.');
      }

      setStatusMessage('Reminder set. We will remind you again in 15 minutes.');
      await loadData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Could not snooze dose.');
    } finally {
      setSubmittingAction(false);
    }
  };

  // 3-Tap: Handle SKIP with reason
  const handleConfirmSkip = async () => {
    if (!skipModalDoseId || !skipReason.trim()) return;

    if (isOffline) {
      queueOfflineAction(skipModalDoseId, 'SKIP', skipReason);
      setDoses((prev) =>
        prev.map((d) =>
          d.id === skipModalDoseId ? { ...d, status: 'SKIPPED', isNextDue: false } : d
        )
      );
      setStatusMessage('Offline: Medicine marked as skipped. Will sync when back online.');
      setSkipModalDoseId(null);
      setSkipReason('');
      return;
    }

    if (!profileId) return;
    setSubmittingAction(true);
    setErrorMessage('');
    try {
      const res = await fetch(`/api/profiles/${profileId}/doses/${skipModalDoseId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'SKIP', skipReason }),
      });

      const data = await res.json();
      if (res.status === 409) {
        const actorName = data.actorName || data.actor || data.message || 'another caregiver';
        setErrorMessage(`Already recorded by ${actorName}.`);
        setSkipModalDoseId(null);
        setSkipReason('');
        await loadData();
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || 'Failed to record skip.');
      }

      setStatusMessage('Medicine marked as skipped. Caregiver has been notified.');
      setSkipModalDoseId(null);
      setSkipReason('');
      await loadData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Could not skip dose.');
    } finally {
      setSubmittingAction(false);
    }
  };

  // Passcode verification to exit Senior Mode
  const handleVerifyPasscodeAndExit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode || passcode.length < 4) {
      setPasscodeError('Please enter your 4-6 digit passcode.');
      return;
    }

    if (!membershipId) {
      router.push('/dashboard');
      return;
    }

    setVerifyingPasscode(true);
    setPasscodeError('');
    try {
      const res = await fetch('/api/auth/passcode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify',
          membershipId,
          passcode,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setPasscodeError(data.error || 'Incorrect passcode. Try again.');
        return;
      }

      // Exit authorized
      setExitModalOpen(false);
      router.push('/dashboard');
    } catch {
      setPasscodeError('Error verifying passcode. Please try again.');
    } finally {
      setVerifyingPasscode(false);
    }
  };

  // Find next pending or snoozed dose
  const nextDose = doses.find((d) => d.status === 'PENDING' || d.status === 'SNOOZED');

  return (
    <div className="min-h-screen ledger-paper text-[#1E1B18]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* Offline Status Banner */}
        {isOffline && (
          <div
            role="alert"
            aria-live="assertive"
            className="mb-6 p-4 rounded-[3px] bg-[#FAF0DC] border-2 border-[#7D4A10] text-[#3B2106] font-bold text-lg flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <WifiOff className="w-6 h-6 shrink-0 text-[#7D4A10]" aria-hidden="true" />
              <span>You are currently OFFLINE. All dose actions are securely saved locally.</span>
            </div>
            {queuedCount > 0 && (
              <Badge variant="warning" className="font-ledger-mono text-sm">
                {queuedCount} Queued
              </Badge>
            )}
          </div>
        )}

        {/* Screen Reader Live Status Region */}
        <div aria-live="polite" className="sr-only" role="status">
          {statusMessage}
        </div>
        {errorMessage && (
          <div aria-live="assertive" className="sr-only" role="alert">
            {errorMessage}
          </div>
        )}

        {/* Accessibility & Display Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 mb-8 bg-[#FAF6EC] rounded-[3px] border border-[#2C2621]">
          <div className="flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-[#1B4332]" aria-hidden="true" />
            <span className="font-semibold text-base sm:text-lg text-[#1E1B18]">Display:</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Text Size Controls */}
            <div
              className="inline-flex rounded-[3px] border border-[#2C2621] p-1 bg-[#EFE8D7]"
              role="group"
              aria-label="Text Size Controls"
            >
              <button
                type="button"
                onClick={() => setTextSize('normal')}
                className={`px-3 py-1.5 rounded-[2px] font-bold text-sm min-h-[40px] transition-colors ${
                  textSize === 'normal'
                    ? 'bg-[#1B4332] text-[#FBF8F1]'
                    : 'text-[#1E1B18] hover:bg-[#E5DCC7]'
                }`}
                aria-label="A Standard text size"
              >
                A
              </button>
              <button
                type="button"
                onClick={() => setTextSize('large')}
                className={`px-3 py-1.5 rounded-[2px] font-bold text-base min-h-[40px] transition-colors ${
                  textSize === 'large'
                    ? 'bg-[#1B4332] text-[#FBF8F1]'
                    : 'text-[#1E1B18] hover:bg-[#E5DCC7]'
                }`}
                aria-label="A+ Large text size"
              >
                A+
              </button>
              <button
                type="button"
                onClick={() => setTextSize('xlarge')}
                className={`px-3 py-1.5 rounded-[2px] font-bold text-lg min-h-[40px] transition-colors ${
                  textSize === 'xlarge'
                    ? 'bg-[#1B4332] text-[#FBF8F1]'
                    : 'text-[#1E1B18] hover:bg-[#E5DCC7]'
                }`}
                aria-label="A++ Extra large text size"
              >
                A++
              </button>
            </div>

            {/* High Contrast Toggle */}
            <button
              type="button"
              onClick={() => setHighContrast(!highContrast)}
              className={`px-4 py-2 rounded-[3px] font-semibold border transition-colors min-h-[48px] ${
                highContrast
                  ? 'bg-black text-white border-black'
                  : 'bg-[#FBF8F1] text-[#1E1B18] border-[#2C2621] hover:bg-[#EFE8D7]'
              }`}
              aria-pressed={highContrast}
            >
              {highContrast ? 'Black & White' : 'High Contrast'}
            </button>

            {/* Language Selector */}
            <LanguageSelector />

            {/* Passcode Protected Exit */}
            <button
              type="button"
              onClick={() => {
                setPasscode('');
                setPasscodeError('');
                setExitModalOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-[3px] font-semibold border border-[#2C2621] bg-[#FBF8F1] text-[#1E1B18] hover:bg-[#EFE8D7] min-h-[48px] transition-colors"
              aria-label="Exit Mode to Dashboard (PIN required)"
            >
              <Lock className="w-4 h-4 text-[#575046]" aria-hidden="true" />
              <span>Exit Mode</span>
            </button>
          </div>
        </div>

        {/* Header */}
        <header className="mb-8 border-b-2 border-[#2C2621] pb-5">
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1B18] mb-2">
            Today&apos;s Medicines
          </h1>
          <p className="text-xl text-[#3D3730]">
            Hello {elderName}. Here are your medicines for today.
          </p>
        </header>

        {/* Loading & Error States */}
        {loading ? (
          <div className="p-12 text-center bg-[#FAF6EC] rounded-[3px] border border-[#2C2621]">
            <RefreshCw className="w-9 h-9 text-[#1B4332] animate-spin mx-auto mb-4" aria-hidden="true" />
            <p className="font-editorial text-2xl font-bold text-[#1E1B18]">
              Loading your medication schedule...
            </p>
          </div>
        ) : errorMessage ? (
          <div className="p-8 bg-[#FAF0EC] border-2 border-[#A63A1E] rounded-[3px] mb-8">
            <p className="text-[#8E2D14] text-xl font-bold">{errorMessage}</p>
            <button
              type="button"
              onClick={loadData}
              className="mt-4 px-6 py-3 bg-[#A63A1E] text-[#FBF8F1] font-bold rounded-[4px] border border-[#7A2712] text-lg hover:bg-[#8C2F17]"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            {/* Next Dose Due (Focused Ledger Entry) */}
            {nextDose ? (
              <section
                aria-labelledby="next-due-heading"
                className="mb-10 bg-[#FAF6EC] border-2 border-[#2C2621] rounded-[4px] overflow-hidden"
              >
                <div className="px-6 py-3.5 bg-[#F3EDE0] border-b border-[#2C2621] flex flex-wrap items-center justify-between gap-3">
                  <Badge variant="critical" className="text-sm px-3 py-1 font-bold tracking-wider">
                    TAKE THIS NOW
                  </Badge>
                  <span className="font-ledger-mono text-lg sm:text-xl font-bold text-[#1E1B18]">
                    Scheduled for {nextDose.timeStr}
                  </span>
                </div>

                <div className="p-6 sm:p-8">
                  <div className="mb-6">
                    <h2
                      id="next-due-heading"
                      className="font-editorial text-3xl sm:text-4xl font-bold text-[#1E1B18] mb-2"
                    >
                      {nextDose.name}
                    </h2>
                    {nextDose.strength && (
                      <p className="text-xl sm:text-2xl font-bold text-[#1B4332] mb-3 font-ledger-mono">
                        Strength: {nextDose.strength}
                      </p>
                    )}
                    <p className="text-xl text-[#1E1B18] bg-[#FBF8F1] p-4 rounded-[3px] border border-[#C6BBA5] leading-relaxed">
                      {nextDose.instructions}
                    </p>
                  </div>

                  {/* Web Speech Read Aloud Button */}
                  <div className="mb-6">
                    <ReadAloudButton
                      textToRead={`Take ${nextDose.name}, strength ${nextDose.strength}. Instruction: ${nextDose.instructions}`}
                      label="Listen to directions"
                      className="w-full text-xl py-4 min-h-[56px] border border-[#2C2621] bg-[#FBF8F1] text-[#1E1B18] hover:bg-[#EFE8D7] font-bold"
                    />
                  </div>

                  {/* Primary Action Buttons */}
                  <div className="flex flex-col gap-3.5">
                    <button
                      type="button"
                      disabled={submittingAction}
                      onClick={() => handleTakeDose(nextDose.id)}
                      className="w-full py-5 px-6 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] disabled:opacity-50 text-[#FBF8F1] border-2 border-[#0F291E] text-2xl font-bold focus-visible:ring-4 focus-visible:ring-[#1B4332] min-h-[64px] flex items-center justify-center gap-3 active:scale-[0.99] transition-transform"
                    >
                      <CheckCircle2 className="w-7 h-7 shrink-0" aria-hidden="true" />
                      <span>I Took This Medicine</span>
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <button
                        type="button"
                        disabled={submittingAction}
                        onClick={() => handleSnoozeDose(nextDose.id)}
                        className="py-4 px-5 rounded-[4px] bg-[#FBF8F1] hover:bg-[#EFE8D7] disabled:opacity-50 text-[#1E1B18] text-xl font-bold border border-[#2C2621] focus-visible:ring-4 focus-visible:ring-[#575046] min-h-[56px] flex items-center justify-center gap-2 transition-colors"
                      >
                        <Clock className="w-5 h-5 text-[#7D4A10] shrink-0" aria-hidden="true" />
                        <span>Remind me in 15 mins</span>
                      </button>

                      <button
                        type="button"
                        disabled={submittingAction}
                        onClick={() => setSkipModalDoseId(nextDose.id)}
                        className="py-4 px-5 rounded-[4px] bg-[#FAF0EC] hover:bg-[#F5E1DA] disabled:opacity-50 text-[#8E2D14] text-xl font-bold border border-[#A63A1E] focus-visible:ring-4 focus-visible:ring-[#A63A1E] min-h-[56px] flex items-center justify-center gap-2 transition-colors"
                      >
                        <AlertCircle className="w-5 h-5 text-[#A63A1E] shrink-0" aria-hidden="true" />
                        <span>Skip (tell us why)</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            ) : (
              <div className="mb-10 p-8 bg-[#E7F0EA] border border-[#1B4332] rounded-[4px] text-center">
                <CheckCircle2 className="w-11 h-11 text-[#1B4332] mx-auto mb-3" aria-hidden="true" />
                <h2 className="font-editorial text-3xl font-bold text-[#143326] mb-2">
                  All Caught Up!
                </h2>
                <p className="text-xl text-[#1B4332]">
                  You have taken all scheduled medicines for today. Great job!
                </p>
              </div>
            )}

            {/* Timeline Blocks */}
            <div className="space-y-9">
              {/* Morning */}
              <section aria-labelledby="morning-block">
                <div className="flex items-center gap-3 mb-4 border-b-2 border-[#2C2621] pb-2">
                  <Coffee className="w-6 h-6 text-[#7D4A10]" aria-hidden="true" />
                  <h3 id="morning-block" className="font-editorial text-2xl font-bold text-[#1E1B18]">
                    Morning (Breakfast)
                  </h3>
                </div>
                <div className="space-y-3">
                  {doses
                    .filter((d) => d.block === 'MORNING')
                    .map((dose) => (
                      <DoseCard
                        key={dose.id}
                        dose={dose}
                        onTake={() => handleTakeDose(dose.id)}
                        onSnooze={() => handleSnoozeDose(dose.id)}
                        onSkip={() => setSkipModalDoseId(dose.id)}
                      />
                    ))}
                  {doses.filter((d) => d.block === 'MORNING').length === 0 && (
                    <p className="text-[#575046] italic text-lg">No morning medicines scheduled.</p>
                  )}
                </div>
              </section>

              {/* Afternoon */}
              <section aria-labelledby="afternoon-block">
                <div className="flex items-center gap-3 mb-4 border-b-2 border-[#2C2621] pb-2">
                  <Sun className="w-6 h-6 text-[#935814]" aria-hidden="true" />
                  <h3 id="afternoon-block" className="font-editorial text-2xl font-bold text-[#1E1B18]">
                    Afternoon (Lunch)
                  </h3>
                </div>
                <div className="space-y-3">
                  {doses
                    .filter((d) => d.block === 'AFTERNOON')
                    .map((dose) => (
                      <DoseCard
                        key={dose.id}
                        dose={dose}
                        onTake={() => handleTakeDose(dose.id)}
                        onSnooze={() => handleSnoozeDose(dose.id)}
                        onSkip={() => setSkipModalDoseId(dose.id)}
                      />
                    ))}
                  {doses.filter((d) => d.block === 'AFTERNOON').length === 0 && (
                    <p className="text-[#575046] italic text-lg">No afternoon medicines scheduled.</p>
                  )}
                </div>
              </section>

              {/* Evening */}
              <section aria-labelledby="evening-block">
                <div className="flex items-center gap-3 mb-4 border-b-2 border-[#2C2621] pb-2">
                  <Sunset className="w-6 h-6 text-[#A63A1E]" aria-hidden="true" />
                  <h3 id="evening-block" className="font-editorial text-2xl font-bold text-[#1E1B18]">
                    Evening (Dinner)
                  </h3>
                </div>
                <div className="space-y-3">
                  {doses
                    .filter((d) => d.block === 'EVENING')
                    .map((dose) => (
                      <DoseCard
                        key={dose.id}
                        dose={dose}
                        onTake={() => handleTakeDose(dose.id)}
                        onSnooze={() => handleSnoozeDose(dose.id)}
                        onSkip={() => setSkipModalDoseId(dose.id)}
                      />
                    ))}
                  {doses.filter((d) => d.block === 'EVENING').length === 0 && (
                    <p className="text-[#575046] italic text-lg">No evening medicines scheduled.</p>
                  )}
                </div>
              </section>

              {/* Bedtime */}
              <section aria-labelledby="bedtime-block">
                <div className="flex items-center gap-3 mb-4 border-b-2 border-[#2C2621] pb-2">
                  <Moon className="w-6 h-6 text-[#1B4332]" aria-hidden="true" />
                  <h3 id="bedtime-block" className="font-editorial text-2xl font-bold text-[#1E1B18]">
                    Bedtime
                  </h3>
                </div>
                <div className="space-y-3">
                  {doses
                    .filter((d) => d.block === 'BEDTIME')
                    .map((dose) => (
                      <DoseCard
                        key={dose.id}
                        dose={dose}
                        onTake={() => handleTakeDose(dose.id)}
                        onSnooze={() => handleSnoozeDose(dose.id)}
                        onSkip={() => setSkipModalDoseId(dose.id)}
                      />
                    ))}
                  {doses.filter((d) => d.block === 'BEDTIME').length === 0 && (
                    <p className="text-[#575046] italic text-lg">No bedtime medicines scheduled.</p>
                  )}
                </div>
              </section>
            </div>
          </>
        )}

        {/* Skip Confirmation Dialog */}
        {skipModalDoseId && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="skip-dialog-title"
            className="fixed inset-0 bg-[#1E1B18]/65 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-[#FBF8F1] rounded-[4px] max-w-lg w-full p-6 sm:p-8 border-2 border-[#2C2621] shadow-[0_14px_36px_rgba(30,27,24,0.25)]">
              <h3 id="skip-dialog-title" className="font-editorial text-2xl font-bold text-[#1E1B18] mb-3">
                Why are you skipping this medicine?
              </h3>
              <p className="text-base sm:text-lg text-[#575046] mb-5">
                Please choose a reason so your family and doctor understand:
              </p>

              <div className="space-y-2.5 mb-6">
                {[
                  'Doctor advised to pause it',
                  'Feeling sick or upset stomach',
                  'Medicine is out of stock',
                  'Side effects or allergic reaction',
                  'Other reason',
                ].map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setSkipReason(reason)}
                    className={`w-full text-left p-4 rounded-[3px] border font-semibold text-lg min-h-[52px] transition-colors ${
                      skipReason === reason
                        ? 'border-2 border-[#1B4332] bg-[#E7F0EA] text-[#143326]'
                        : 'border-[#C6BBA5] bg-[#FAF6EC] text-[#1E1B18] hover:bg-[#EFE8D7]'
                    }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSkipModalDoseId(null);
                    setSkipReason('');
                  }}
                  className="flex-1 py-3.5 px-5 rounded-[4px] border border-[#2C2621] bg-[#EFE8D7] hover:bg-[#E5DCC7] text-[#1E1B18] font-bold text-lg min-h-[52px]"
                >
                  Go Back
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSkip}
                  disabled={!skipReason || submittingAction}
                  className="flex-1 py-3.5 px-5 rounded-[4px] bg-[#A63A1E] hover:bg-[#8C2F17] disabled:opacity-50 text-[#FBF8F1] border border-[#7A2712] font-bold text-lg min-h-[52px]"
                >
                  Confirm Skip
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Passcode Exit Gate Modal */}
        {exitModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="exit-modal-title"
            className="fixed inset-0 bg-[#1E1B18]/65 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-[#FBF8F1] rounded-[4px] max-w-md w-full p-6 sm:p-8 border-2 border-[#2C2621] shadow-[0_14px_36px_rgba(30,27,24,0.25)]">
              <div className="flex items-center gap-3 mb-3">
                <Lock className="w-6 h-6 text-[#1B4332]" aria-hidden="true" />
                <h3 id="exit-modal-title" className="font-editorial text-2xl font-bold text-[#1E1B18]">
                  Caregiver Passcode
                </h3>
              </div>
              <p className="text-base text-[#575046] mb-5">
                To prevent accidental changes, enter your 4-6 digit passcode to switch to the Caregiver Dashboard.
              </p>

              <form onSubmit={handleVerifyPasscodeAndExit} className="space-y-4">
                <div>
                  <label htmlFor="exit-passcode" className="sr-only">
                    Passcode
                  </label>
                  <input
                    id="exit-passcode"
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Enter 4-6 digit PIN"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value.replace(/\D/g, ''))}
                    className="w-full p-4 text-center text-3xl tracking-widest font-ledger-mono bg-[#FAF6EC] border border-[#2C2621] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                    autoFocus
                  />
                </div>

                {passcodeError && (
                  <div role="alert" aria-live="assertive" className="text-[#A63A1E] font-bold text-sm">
                    {passcodeError}
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setExitModalOpen(false)}
                    className="flex-1 py-3.5 px-4 rounded-[4px] border border-[#2C2621] bg-[#EFE8D7] hover:bg-[#E5DCC7] text-[#1E1B18] font-bold text-base"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={verifyingPasscode || passcode.length < 4}
                    className="flex-1 py-3.5 px-4 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] disabled:opacity-50 text-[#FBF8F1] border border-[#0F291E] font-bold text-base"
                  >
                    {verifyingPasscode ? 'Verifying...' : 'Unlock'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DoseCard({
  dose,
  onTake,
  onSnooze,
  onSkip,
}: {
  dose: DoseItem;
  onTake: () => void;
  onSnooze: () => void;
  onSkip: () => void;
}) {
  const isTaken = dose.status === 'TAKEN' || dose.status === 'LATE_TAKEN';
  const isSkipped = dose.status === 'SKIPPED';
  const isMissed = dose.status === 'MISSED';

  return (
    <div
      className={`p-5 rounded-[3px] border transition-colors ${
        isTaken
          ? 'bg-[#E7F0EA] border-[#84A792]'
          : isSkipped
          ? 'bg-[#EFE9DC] border-[#C6BBA5]'
          : isMissed
          ? 'bg-[#FAF0EC] border-[#A63A1E]'
          : 'bg-[#FAF6EC] border-[#2C2621]'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-1">
            <span className="font-editorial text-xl font-bold text-[#1E1B18]">{dose.name}</span>
            {dose.strength && (
              <span className="font-ledger-mono text-sm font-bold text-[#1B4332] bg-[#E7F0EA] border border-[#9BB9A7] px-2.5 py-0.5 rounded-[3px]">
                {dose.strength}
              </span>
            )}
          </div>
          <p className="text-base text-[#3D3730] mb-1">{dose.instructions}</p>
          <p className="font-ledger-mono text-sm font-semibold text-[#575046]">
            Scheduled: {dose.timeStr}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {isTaken ? (
            <div className="flex items-center gap-2 text-[#143326] font-bold text-base bg-[#D9E7DD] px-4 py-2 rounded-[3px] border border-[#84A792]">
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              <span>Taken</span>
            </div>
          ) : isSkipped ? (
            <div className="flex items-center gap-2 text-[#3D3730] font-bold text-base bg-[#E5DCC7] px-4 py-2 rounded-[3px] border border-[#B5A992]">
              <AlertCircle className="w-5 h-5" aria-hidden="true" />
              <span>Skipped</span>
            </div>
          ) : isMissed ? (
            <div className="flex items-center gap-2 text-[#8E2D14] font-bold text-base bg-[#F5E1DA] px-4 py-2 rounded-[3px] border border-[#A63A1E]">
              <AlertCircle className="w-5 h-5" aria-hidden="true" />
              <span>Missed</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onTake}
                className="py-3 px-5 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-[#FBF8F1] border border-[#0F291E] font-bold text-base min-h-[48px] active:scale-[0.98] transition-transform"
              >
                Take Now
              </button>
              <button
                type="button"
                onClick={onSnooze}
                className="p-3 rounded-[4px] border border-[#2C2621] bg-[#FBF8F1] hover:bg-[#EFE8D7] text-[#1E1B18] min-h-[48px]"
                aria-label="Snooze this medicine"
              >
                <Clock className="w-5 h-5 text-[#7D4A10]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onSkip}
                className="p-3 rounded-[4px] border border-[#A63A1E] bg-[#FAF0EC] hover:bg-[#F5E1DA] text-[#8E2D14] min-h-[48px]"
                aria-label="Skip this medicine"
              >
                <AlertCircle className="w-5 h-5 text-[#A63A1E]" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
