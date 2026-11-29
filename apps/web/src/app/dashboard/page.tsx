'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  Pill,
  Calendar,
  FileText,
  Activity,
  ShieldAlert,
  Plus,
  Flame,
  CheckCircle,
  AlertTriangle,
  Clock,
  Printer,
  Edit2,
  Trash2,
  Lock,
  RefreshCw,
  Check,
  X,
} from 'lucide-react';
import { Badge, Button } from '@elder-care/ui';
import {
  calculateAdherence,
  calculateStreak,
  generateDeterministicInsights,
  isLowStock,
  calculateDaysOfSupply,
} from '@elder-care/core';
import { ConfirmDialog } from '@/components/ui/dialog';
import { useTranslation, LanguageSelector } from '@/lib/i18n';

export default function CareCircleDashboardPage() {
  const router = useRouter();

  const [activeTab, setActiveTab] = React.useState<
    'overview' | 'medications' | 'appointments' | 'notes' | 'circle' | 'audit'
  >('overview');

  // Active Profile & Session State
  const [profile, setProfile] = React.useState<any>(null);
  const [profileId, setProfileId] = React.useState<string | null>(null);
  const [allMemberships, setAllMemberships] = React.useState<any[]>([]);
  const [userRole, setUserRole] = React.useState<string>('CAREGIVER');
  const [userScopes, setUserScopes] = React.useState<string[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [statusMessage, setStatusMessage] = React.useState('');
  const [errorMessage, setErrorMessage] = React.useState('');

  // Domain Collections State
  const [medications, setMedications] = React.useState<any[]>([]);
  const [appointments, setAppointments] = React.useState<any[]>([]);
  const [careNotes, setCareNotes] = React.useState<any[]>([]);
  const [members, setMembers] = React.useState<any[]>([]);
  const [activities, setActivities] = React.useState<any[]>([]);
  const [doses, setDoses] = React.useState<any[]>([]);

  // Modals State
  const [addMedModalOpen, setAddMedModalOpen] = React.useState(false);
  const [stockModalMed, setStockModalMed] = React.useState<any | null>(null);
  const [newStockCount, setNewStockCount] = React.useState<number>(0);
  const [addApptModalOpen, setAddApptModalOpen] = React.useState(false);
  const [addNoteModalOpen, setAddNoteModalOpen] = React.useState(false);
  const [inviteModalOpen, setInviteModalOpen] = React.useState(false);
  const [scopeModalMember, setScopeModalMember] = React.useState<any | null>(null);
  const [editScopes, setEditScopes] = React.useState<Record<string, boolean>>({});
  const [elderConfirmMemberModal, setElderConfirmMemberModal] = React.useState<any | null>(null);
  const [elderConfirmScopes, setElderConfirmScopes] = React.useState<Record<string, boolean>>({});
  const [transferOwnershipTarget, setTransferOwnershipTarget] = React.useState<any | null>(null);
  const [rotateConfirmOpen, setRotateConfirmOpen] = React.useState(false);
  const [removeMemberTarget, setRemoveMemberTarget] = React.useState<string | null>(null);

  // Real Audit Logs State
  const [auditLogs, setAuditLogs] = React.useState<any[]>([]);
  const [loadingAuditLogs, setLoadingAuditLogs] = React.useState(false);

  // Form Submitting & Field Errors
  const [formSubmitting, setFormSubmitting] = React.useState(false);
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({});

  // Medication Form State
  const [medForm, setMedForm] = React.useState({
    name: '',
    genericName: '',
    strength: '500 mg',
    form: 'Tablet',
    criticality: 'STANDARD',
    instructions: 'Take with food and water',
    stockCount: 30,
    refillThreshold: 7,
    timesOfDay: '08:00, 20:00',
    startDate: new Date().toISOString().slice(0, 10),
  });

  // Appointment Form State
  const [apptForm, setApptForm] = React.useState({
    title: '',
    doctorName: '',
    clinicName: '',
    scheduledAt: '',
    travelMinutes: 30,
    isPrivate: false,
    questionsToAsk: '',
  });

  // Note Form State
  const [noteForm, setNoteForm] = React.useState({
    body: '',
    isPrivate: false,
  });

  // Invite Form State
  const [inviteForm, setInviteForm] = React.useState({
    email: '',
    role: 'CAREGIVER',
    scopeManageMeds: true,
    scopeViewMeds: true,
    scopeManageAppts: true,
    scopeViewAppts: true,
    scopeWriteNotes: true,
    scopeViewNotes: true,
    scopeViewPrivate: false,
  });

  // Initial Fetch: Profile & Session
  const loadProfile = React.useCallback(async (targetIdOverride?: string) => {
    try {
      setLoading(true);
      const meRes = await fetch('/api/auth/me');
      if (!meRes.ok) {
        if (meRes.status === 401) {
          router.push('/login?redirect=/dashboard');
          return;
        }
        throw new Error('Failed to load authenticated user.');
      }

      const meData = await meRes.json();
      const memberships = meData.memberships || [];
      setAllMemberships(memberships);

      const savedProfileId =
        targetIdOverride || (typeof window !== 'undefined' ? localStorage.getItem('eldercare_active_profile') : null);

      const targetMembership =
        memberships.find((m: any) => {
          const p = m.profile || m.careProfile;
          return p?.id === savedProfileId;
        }) || memberships[0];

      const activeProfile = targetMembership?.profile || targetMembership?.careProfile;
      if (!targetMembership || !activeProfile) {
        setErrorMessage('No active care profile found.');
        setLoading(false);
        return;
      }

      const activeId = activeProfile.id;
      setProfileId(activeId);

      // Fetch profile details & members
      const profRes = await fetch(`/api/profiles/${activeId}`);
      if (profRes.ok) {
        const profData = await profRes.json();
        setProfile(profData.data.profile);
        setUserRole(profData.data.userRole);
        setUserScopes(profData.data.scopes || []);
        setMembers(profData.data.members || []);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error loading dashboard.');
    } finally {
      setLoading(false);
    }
  }, [router]);

  const handleSwitchProfile = async (newProfileId: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('eldercare_active_profile', newProfileId);
    }
    setProfileId(newProfileId);
    await loadProfile(newProfileId);
    await loadCollections(newProfileId);
  };

  // Load Tab Specific Collections
  const loadCollections = React.useCallback(async (pId: string) => {
    try {
      const [medsRes, apptsRes, notesRes, actRes, dosesRes] = await Promise.all([
        fetch(`/api/profiles/${pId}/medications`),
        fetch(`/api/profiles/${pId}/appointments`),
        fetch(`/api/profiles/${pId}/care-notes`),
        fetch(`/api/profiles/${pId}/activity`),
        fetch(`/api/profiles/${pId}/doses`),
      ]);

      if (medsRes.ok) {
        const d = await medsRes.json();
        setMedications(d.data || []);
      }
      if (apptsRes.ok) {
        const d = await apptsRes.json();
        setAppointments(d.data || []);
      }
      if (notesRes.ok) {
        const d = await notesRes.json();
        setCareNotes(d.data || []);
      }
      if (actRes.ok) {
        const d = await actRes.json();
        setActivities(d.data || []);
      }
      if (dosesRes.ok) {
        const d = await dosesRes.json();
        setDoses(d.data || []);
      }
    } catch {
      // ignore collection fetch errors
    }
  }, []);

  React.useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  React.useEffect(() => {
    if (profileId) {
      loadCollections(profileId);
    }
  }, [profileId, loadCollections]);

  // Calculate Real Adherence (7-day, 30-day, streaks, and patterns)
  const now = React.useMemo(() => new Date(), []);
  const sevenDaysAgo = React.useMemo(() => new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), []);
  const thirtyDaysAgo = React.useMemo(() => new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), []);

  const doses7d = React.useMemo(() => {
    return (doses || []).filter((d) => new Date(d.scheduledAt) >= sevenDaysAgo);
  }, [doses, sevenDaysAgo]);

  const doses30d = React.useMemo(() => {
    return (doses || []).filter((d) => new Date(d.scheduledAt) >= thirtyDaysAgo);
  }, [doses, thirtyDaysAgo]);

  const adherence7d = React.useMemo(() => {
    return calculateAdherence(
      doses7d.map((d) => ({
        id: d.id,
        scheduledAt: d.scheduledAt,
        status: d.status,
        skipReason: d.skipReason,
      })),
      now
    );
  }, [doses7d, now]);

  const adherence30d = React.useMemo(() => {
    return calculateAdherence(
      doses30d.map((d) => ({
        id: d.id,
        scheduledAt: d.scheduledAt,
        status: d.status,
        skipReason: d.skipReason,
      })),
      now
    );
  }, [doses30d, now]);

  const streak = React.useMemo(() => {
    const daysMap = new Map<string, any[]>();
    for (const d of doses || []) {
      const dateStr = new Date(d.scheduledAt).toISOString().slice(0, 10);
      const list = daysMap.get(dateStr) || [];
      list.push(d);
      daysMap.set(dateStr, list);
    }
    const daysArr = Array.from(daysMap.entries()).map(([dateStr, dList]) => ({ dateStr, doses: dList }));
    return calculateStreak(daysArr, now.toISOString().slice(0, 10));
  }, [doses, now]);

  const missedPatterns = React.useMemo(() => {
    return generateDeterministicInsights(doses || []);
  }, [doses]);

  // Load Real Audit Logs
  const loadAuditLogs = React.useCallback(async () => {
    if (!profileId) return;
    try {
      setLoadingAuditLogs(true);
      const res = await fetch(`/api/profiles/${profileId}/audit-logs`);
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data.data || []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingAuditLogs(false);
    }
  }, [profileId]);

  React.useEffect(() => {
    if (activeTab === 'audit' && profileId) {
      loadAuditLogs();
    }
  }, [activeTab, profileId, loadAuditLogs]);

  // Low Stock Medications
  const lowStockMeds = React.useMemo(() => {
    return medications.filter((m) => isLowStock(m.stockCount, m.refillThreshold));
  }, [medications]);

  // Handle Medication Creation Form Submit
  const handleAddMedication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileId) return;

    setFormSubmitting(true);
    setFormErrors({});
    try {
      const times = medForm.timesOfDay.split(',').map((t) => t.trim()).filter(Boolean);
      const res = await fetch(`/api/profiles/${profileId}/medications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: medForm.name,
          genericName: medForm.genericName || undefined,
          strength: medForm.strength,
          form: medForm.form,
          criticality: medForm.criticality,
          instructions: medForm.instructions || undefined,
          stockCount: Number(medForm.stockCount),
          refillThreshold: Number(medForm.refillThreshold),
          timesOfDay: times.length > 0 ? times : ['08:00'],
          startDate: new Date(medForm.startDate).toISOString(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.details) {
          setFormErrors(data.details);
        } else {
          setFormErrors({ general: data.error || 'Failed to add medication' });
        }
        return;
      }

      setStatusMessage(`Medication ${medForm.name} added successfully.`);
      setAddMedModalOpen(false);
      setMedForm({
        name: '',
        genericName: '',
        strength: '500 mg',
        form: 'Tablet',
        criticality: 'STANDARD',
        instructions: 'Take with food and water',
        stockCount: 30,
        refillThreshold: 7,
        timesOfDay: '08:00, 20:00',
        startDate: new Date().toISOString().slice(0, 10),
      });
      loadCollections(profileId);
    } catch {
      setFormErrors({ general: 'Network error adding medication.' });
    } finally {
      setFormSubmitting(false);
    }
  };

  // Handle Stock Adjustment
  const handleAdjustStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileId || !stockModalMed) return;

    setFormSubmitting(true);
    setFormErrors({});
    try {
      const res = await fetch(`/api/profiles/${profileId}/medications/${stockModalMed.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stockCount: Number(newStockCount),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormErrors({ general: data.error || 'Failed to update stock.' });
        return;
      }

      setStatusMessage(`Stock for ${stockModalMed.name} updated to ${newStockCount}.`);
      setStockModalMed(null);
      loadCollections(profileId);
    } catch {
      setFormErrors({ general: 'Network error updating stock.' });
    } finally {
      setFormSubmitting(false);
    }
  };

  // Handle Appointment Creation
  const handleAddAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileId) return;

    setFormSubmitting(true);
    setFormErrors({});
    try {
      const res = await fetch(`/api/profiles/${profileId}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: apptForm.title,
          doctorName: apptForm.doctorName,
          clinicName: apptForm.clinicName || undefined,
          scheduledAt: apptForm.scheduledAt ? new Date(apptForm.scheduledAt).toISOString() : new Date().toISOString(),
          travelMinutes: Number(apptForm.travelMinutes),
          isPrivate: apptForm.isPrivate,
          questionsToAsk: apptForm.questionsToAsk || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.details) {
          setFormErrors(data.details);
        } else {
          setFormErrors({ general: data.error || 'Failed to schedule appointment' });
        }
        return;
      }

      setStatusMessage('Appointment scheduled successfully.');
      setAddApptModalOpen(false);
      setApptForm({
        title: '',
        doctorName: '',
        clinicName: '',
        scheduledAt: '',
        travelMinutes: 30,
        isPrivate: false,
        questionsToAsk: '',
      });
      loadCollections(profileId);
    } catch {
      setFormErrors({ general: 'Network error scheduling appointment.' });
    } finally {
      setFormSubmitting(false);
    }
  };

  // Handle Care Note Creation
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileId) return;

    setFormSubmitting(true);
    setFormErrors({});
    try {
      const res = await fetch(`/api/profiles/${profileId}/care-notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          body: noteForm.body,
          isPrivate: noteForm.isPrivate,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.details) {
          setFormErrors(data.details);
        } else {
          setFormErrors({ general: data.error || 'Failed to add care note' });
        }
        return;
      }

      setStatusMessage('Care note added successfully.');
      setAddNoteModalOpen(false);
      setNoteForm({ body: '', isPrivate: false });
      loadCollections(profileId);
    } catch {
      setFormErrors({ general: 'Network error adding note.' });
    } finally {
      setFormSubmitting(false);
    }
  };

  // Handle Care Circle Invitation
  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileId) return;

    setFormSubmitting(true);
    setFormErrors({});
    try {
      const scopes: Record<string, boolean> = {
        manage_medications: inviteForm.scopeManageMeds,
        view_medications: inviteForm.scopeViewMeds,
        manage_appointments: inviteForm.scopeManageAppts,
        view_appointments: inviteForm.scopeViewAppts,
        write_notes: inviteForm.scopeWriteNotes,
        view_notes: inviteForm.scopeViewNotes,
        view_private_items: inviteForm.scopeViewPrivate,
      };

      const res = await fetch(`/api/profiles/${profileId}/care-circle/invite`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: inviteForm.email,
          role: inviteForm.role,
          scopes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.details) {
          setFormErrors(data.details);
        } else {
          setFormErrors({ general: data.error || 'Failed to send invitation' });
        }
        return;
      }

      setStatusMessage(`Invitation sent to ${inviteForm.email}.`);
      setInviteModalOpen(false);
      setInviteForm({
        email: '',
        role: 'CAREGIVER',
        scopeManageMeds: true,
        scopeViewMeds: true,
        scopeManageAppts: true,
        scopeViewAppts: true,
        scopeWriteNotes: true,
        scopeViewNotes: true,
        scopeViewPrivate: false,
      });
      loadProfile();
    } catch {
      setFormErrors({ general: 'Network error sending invitation.' });
    } finally {
      setFormSubmitting(false);
    }
  };

  // Handle Confirm Member (with optional custom scopes)
  const handleConfirmMember = async (memberId: string, confirmedScopes?: Record<string, boolean>) => {
    if (!profileId) return;
    try {
      const res = await fetch(`/api/profiles/${profileId}/care-circle/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ membershipId: memberId, confirmedScopes }),
      });
      if (res.ok) {
        setStatusMessage('Member successfully confirmed.');
        setElderConfirmMemberModal(null);
        loadProfile();
      }
    } catch {
      // ignore
    }
  };

  // Handle Rotate Emergency Code (Radix Confirm Dialog)
  const executeRotateEmergencyCode = async () => {
    if (!profileId) return;
    try {
      const res = await fetch(`/api/profiles/${profileId}/emergency-code`, {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setProfile((prev: any) => ({ ...prev, emergencyCode: data.emergencyCode }));
        setStatusMessage(`Emergency code rotated successfully to: ${data.emergencyCode}`);
      } else {
        setErrorMessage(data.error || 'Failed to rotate emergency code.');
      }
    } catch {
      setErrorMessage('Network error rotating emergency code.');
    }
  };

  const handleRotateEmergencyCode = () => {
    setRotateConfirmOpen(true);
  };

  // Handle Save Scopes
  const handleSaveScopes = async () => {
    if (!profileId || !scopeModalMember) return;
    try {
      const res = await fetch(`/api/profiles/${profileId}/care-circle/${scopeModalMember.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scopes: editScopes }),
      });
      if (res.ok) {
        setStatusMessage('Member scopes updated successfully.');
        setScopeModalMember(null);
        loadProfile();
      } else {
        const data = await res.json();
        setErrorMessage(data.error || 'Failed to update member scopes.');
      }
    } catch {
      setErrorMessage('Network error updating scopes.');
    }
  };

  // Handle Transfer Profile Ownership
  const handleTransferOwnership = async (targetMembershipId: string) => {
    if (!profileId) return;
    try {
      const res = await fetch(`/api/profiles/${profileId}/care-circle/transfer-ownership`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetMembershipId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMessage('Profile ownership successfully transferred.');
        setTransferOwnershipTarget(null);
        loadProfile();
      } else {
        setErrorMessage(data.error || 'Failed to transfer ownership.');
      }
    } catch {
      setErrorMessage('Network error transferring ownership.');
    }
  };

  // Handle Remove Member (Radix Confirm Dialog)
  const executeRemoveMember = async () => {
    if (!profileId || !removeMemberTarget) return;
    try {
      const res = await fetch(`/api/profiles/${profileId}/care-circle/${removeMemberTarget}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setStatusMessage('Member removed from Care Circle.');
        loadProfile();
      }
    } catch {
      // ignore
    } finally {
      setRemoveMemberTarget(null);
    }
  };

  const handleRemoveMember = (memberId: string) => {
    setRemoveMemberTarget(memberId);
  };

  // Handle Cancel Scheduled Deletion
  const handleCancelDeletion = async () => {
    if (!profileId) return;
    try {
      const res = await fetch(`/api/profiles/${profileId}/delete`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setStatusMessage('Scheduled deletion was cancelled. Your profile and records are preserved.');
        setProfile((prev: any) => ({ ...prev, deletionRequestedAt: null }));
      }
    } catch {
      setErrorMessage('Failed to cancel deletion.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen ledger-paper flex items-center justify-center px-4 py-16 text-center text-[#1E1B18]">
        <div>
          <RefreshCw className="w-9 h-9 text-[#1B4332] animate-spin mx-auto mb-4" aria-hidden="true" />
          <p className="font-editorial text-2xl font-bold text-[#1E1B18]">
            Loading Care Circle Dashboard...
          </p>
        </div>
      </div>
    );
  }

  const elderDisplayName = profile?.displayName || 'Care Profile';
  const isOwner = userRole === 'OWNER';

  return (
    <div className="min-h-screen ledger-paper text-[#1E1B18]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Screen Reader Live Status Region */}
        <div aria-live="polite" className="sr-only" role="status">
          {statusMessage}
        </div>
        {errorMessage && (
          <div aria-live="assertive" className="sr-only" role="alert">
            {errorMessage}
          </div>
        )}

        {/* Pending Deletion Warning Banner */}
        {profile?.deletionRequestedAt && (
          <div
            role="alert"
            aria-live="assertive"
            className="mb-6 p-4 rounded-[3px] bg-[#9E3219] border-2 border-[#6B1E0D] text-[#FBF8F1] font-bold flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <Trash2 className="w-6 h-6 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-lg">
                  Permanent Profile Deletion Scheduled for{' '}
                  {new Date(new Date(profile.deletionRequestedAt).getTime() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                </p>
                <p className="text-sm text-[#FCE8E2] font-normal">
                  You are in the 30-day grace period. You can cancel this request at any time before that date.
                </p>
              </div>
            </div>
            {isOwner && (
              <button
                type="button"
                onClick={handleCancelDeletion}
                className="px-4 py-2 bg-[#FBF8F1] text-[#8E2D14] border border-[#2C2621] font-bold rounded-[3px] hover:bg-[#EFE8D7] text-sm shrink-0"
              >
                Cancel Deletion
              </button>
            )}
          </div>
        )}

        {/* Low-Stock Warning Alert Banner */}
        {lowStockMeds.length > 0 && (
          <div
            role="alert"
            aria-live="assertive"
            className="mb-6 p-4 rounded-[3px] bg-[#FAF0DC] border border-[#7D4A10] text-[#3B2106] flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-[#935814] shrink-0" aria-hidden="true" />
              <div>
                <span className="font-bold text-base">Low Stock Alert: </span>
                <span>
                  {lowStockMeds.map((m) => `${m.name} (${m.stockCount} remaining)`).join(', ')}.
                  Refill recommended.
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('medications')}
              className="px-4 py-2 rounded-[3px] bg-[#7D4A10] hover:bg-[#61390B] text-[#FBF8F1] font-bold text-sm shrink-0"
            >
              View Stock
            </button>
          </div>
        )}

        {/* Profile Header Folio */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-8 bg-[#FAF6EC] p-6 rounded-[3px] border-2 border-[#2C2621]">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="font-editorial text-3xl font-bold text-[#1E1B18]">{elderDisplayName}</h1>
              <Badge variant="success" className="text-sm">Active Care Circle</Badge>
              <Badge variant={isOwner ? 'default' : 'outline'} className="text-xs">
                Role: {userRole}
              </Badge>

              {/* Multi-Profile Switcher */}
              {allMemberships.length > 1 && (
                <div className="flex items-center gap-2 bg-[#FBF8F1] rounded-[3px] px-3 py-1 border border-[#8C806E] ml-1">
                  <label htmlFor="profile-switcher" className="font-ledger-mono text-xs font-bold text-[#575046] uppercase">
                    Switch:
                  </label>
                  <select
                    id="profile-switcher"
                    value={profileId || ''}
                    onChange={(e) => handleSwitchProfile(e.target.value)}
                    className="bg-transparent text-sm font-bold text-[#1E1B18] focus:outline-none cursor-pointer"
                  >
                    {allMemberships.map((m: any) => {
                      const p = m.profile || m.careProfile;
                      return (
                        <option key={p.id} value={p.id}>
                          {p.displayName || p.elderName} ({m.role})
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}
            </div>
            <p className="text-[#575046] text-base">
              Timezone: <span className="font-ledger-mono text-sm text-[#1E1B18]">{profile?.timezone || 'Asia/Kolkata'}</span> · Doctor: {profile?.primaryDoctorName || 'None assigned'} · Hospital: {profile?.preferredHospital || 'None'}
            </p>
          </div>

          <div className="flex flex-wrap items-center lg:justify-end gap-2.5">
            <Link
              href="/senior"
              className="px-4 py-2.5 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-[#FBF8F1] border border-[#0F291E] font-semibold min-h-[48px] flex items-center gap-2 transition-colors"
            >
              Switch to Senior Mode
            </Link>

            {isOwner && profile?.emergencyCode ? (
              <div className="flex items-center gap-1.5">
                <Link
                  href={`/profiles/${profileId}/emergency?code=${profile.emergencyCode}`}
                  className="px-4 py-2.5 rounded-[4px] bg-[#FAF0EC] text-[#8E2D14] font-bold border border-[#A63A1E] hover:bg-[#F5E1DA] min-h-[48px] flex items-center gap-2 transition-colors"
                  title={`Emergency Code: ${profile.emergencyCode}`}
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>Emergency Card ({profile.emergencyCode})</span>
                </Link>
                <button
                  type="button"
                  onClick={handleRotateEmergencyCode}
                  className="px-3 py-2.5 rounded-[4px] bg-[#EFE8D7] hover:bg-[#E5DCC7] text-[#1E1B18] text-xs font-bold border border-[#2C2621] min-h-[48px]"
                  title="Rotate emergency code"
                >
                  Rotate
                </button>
              </div>
            ) : (
              <span
                className="px-3 py-2 rounded-[3px] bg-[#EFE8D7] text-[#575046] border border-[#C6BBA5] text-xs font-semibold flex items-center gap-1.5"
                title="Emergency code is protected and restricted to the profile OWNER"
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
                Emergency Code Protected (OWNER only)
              </span>
            )}
            <LanguageSelector />
            <div className="flex items-center gap-2">
              <a
                href={`/api/profiles/${profileId}/export?format=json`}
                download
                className="px-3 py-2 rounded-[3px] border border-[#2C2621] bg-[#FBF8F1] hover:bg-[#EFE8D7] text-[#1E1B18] text-xs font-bold min-h-[44px] inline-flex items-center"
                title="Export complete record as JSON"
              >
                Export JSON
              </a>
              <a
                href={`/api/profiles/${profileId}/export?format=csv`}
                download
                className="px-3 py-2 rounded-[3px] border border-[#2C2621] bg-[#FBF8F1] hover:bg-[#EFE8D7] text-[#1E1B18] text-xs font-bold min-h-[44px] inline-flex items-center"
                title="Export complete record as CSV"
              >
                Export CSV
              </a>
            </div>
          </div>
        </header>

        {/* Navigation Tabs */}
        <nav
          className="flex overflow-x-auto flex-nowrap gap-1.5 mb-8 border-b-2 border-[#2C2621]"
          aria-label="Dashboard Tabs"
        >
          {[
            { id: 'overview', label: 'Adherence & Overview', icon: Activity },
            { id: 'medications', label: 'Medicines & Stock', icon: Pill },
            { id: 'appointments', label: 'Appointments', icon: Calendar },
            { id: 'notes', label: 'Care Notes', icon: FileText },
            { id: 'circle', label: 'Care Circle', icon: Users },
            { id: 'audit', label: 'Audit Trail', icon: ShieldAlert },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`shrink-0 whitespace-nowrap flex items-center gap-2 px-4 py-3 rounded-t-[3px] font-semibold text-sm sm:text-base transition-colors min-h-[48px] border border-b-0 ${
                  isActive
                    ? 'bg-[#1B4332] text-[#FBF8F1] border-[#0F291E]'
                    : 'bg-transparent text-[#575046] border-transparent hover:text-[#1E1B18] hover:bg-[#EFE8D7]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Tab 1: Overview & Adherence */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Ruled 4-Cell Metrics Strip */}
            <div className="bg-[#FAF6EC] rounded-[3px] border border-[#2C2621] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#D2C8B4]">
              <div className="p-5 sm:p-6">
                <span className="font-ledger-mono text-xs uppercase tracking-wider text-[#575046] font-semibold">
                  7-Day Adherence
                </span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span
                    className={`font-ledger-mono text-4xl font-bold ${
                      adherence7d.percentage >= 85 ? 'text-[#1B4332]' : 'text-[#A63A1E]'
                    }`}
                  >
                    {adherence7d.percentage}%
                  </span>
                  <span className="text-[#575046] text-xs font-ledger-mono">Target &gt;90%</span>
                </div>
                <p className="text-[#575046] text-xs mt-2.5">
                  {adherence7d.takenCount + adherence7d.lateTakenCount} of {adherence7d.totalEligibleDoses} eligible doses recorded
                </p>
              </div>

              <div className="p-5 sm:p-6">
                <span className="font-ledger-mono text-xs uppercase tracking-wider text-[#575046] font-semibold">
                  30-Day Adherence
                </span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span
                    className={`font-ledger-mono text-4xl font-bold ${
                      adherence30d.percentage >= 85 ? 'text-[#1B4332]' : 'text-[#A63A1E]'
                    }`}
                  >
                    {adherence30d.percentage}%
                  </span>
                  <span className="text-[#575046] text-xs font-ledger-mono">Target &gt;90%</span>
                </div>
                <p className="text-[#575046] text-xs mt-2.5">
                  {adherence30d.takenCount + adherence30d.lateTakenCount} of {adherence30d.totalEligibleDoses} eligible doses recorded
                </p>
              </div>

              <div className="p-5 sm:p-6">
                <span className="font-ledger-mono text-xs uppercase tracking-wider text-[#575046] font-semibold">
                  Adherence Streak
                </span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="font-ledger-mono text-4xl font-bold text-[#1E1B18]">{streak}</span>
                  <span className="text-[#575046] text-xs font-ledger-mono">Consecutive Days</span>
                </div>
                <p className="text-[#575046] text-xs mt-2.5">
                  Full adherence across scheduled medications
                </p>
              </div>

              <div className="p-5 sm:p-6">
                <span className="font-ledger-mono text-xs uppercase tracking-wider text-[#575046] font-semibold">
                  Inventory Status
                </span>
                <div className="flex items-center gap-2 mt-2">
                  {lowStockMeds.length > 0 ? (
                    <>
                      <AlertTriangle className="w-7 h-7 text-[#A63A1E]" aria-hidden="true" />
                      <span className="font-ledger-mono text-3xl font-bold text-[#A63A1E]">
                        {lowStockMeds.length} Low
                      </span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-7 h-7 text-[#1B4332]" aria-hidden="true" />
                      <span className="font-editorial text-3xl font-bold text-[#1B4332]">
                        Stock Good
                      </span>
                    </>
                  )}
                </div>
                <p className="text-[#575046] text-xs mt-2.5 font-ledger-mono">
                  {medications.length} active prescriptions tracked
                </p>
              </div>
            </div>

            {/* Missed Dose Patterns & Insights Folio */}
            <div className="bg-[#FAF6EC] p-6 rounded-[3px] border border-[#2C2621]">
              <h3 className="font-editorial text-xl font-bold text-[#1E1B18] mb-3 border-b border-[#D2C8B4] pb-2">
                Missed-Dose Pattern Analysis
              </h3>
              {missedPatterns.length > 0 ? (
                <div className="space-y-2.5">
                  {missedPatterns.map((pattern, idx) => {
                    const isPositiveInsight =
                      /without any missed|no missed|consistent|all scheduled doses have been taken/i.test(
                        pattern
                      );
                    return isPositiveInsight ? (
                      <div
                        key={idx}
                        className="flex items-center gap-3 p-3.5 bg-[#E7F0EA] border border-[#9BB9A7] text-[#143326] rounded-[3px] text-sm font-medium"
                      >
                        <CheckCircle className="w-5 h-5 text-[#1B4332] shrink-0" aria-hidden="true" />
                        <span>{pattern}</span>
                      </div>
                    ) : (
                      <div
                        key={idx}
                        className="flex items-center gap-3 p-3.5 bg-[#FAF0DC] border border-[#7D4A10] text-[#3B2106] rounded-[3px] text-sm font-medium"
                      >
                        <AlertTriangle className="w-5 h-5 text-[#935814] shrink-0" aria-hidden="true" />
                        <span>{pattern}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center gap-3 p-3.5 bg-[#E7F0EA] border border-[#9BB9A7] text-[#143326] rounded-[3px] text-sm font-medium">
                  <CheckCircle className="w-5 h-5 text-[#1B4332] shrink-0" aria-hidden="true" />
                  <span>No adverse missed-dose patterns detected. Routine adherence is consistent.</span>
                </div>
              )}
            </div>

            {/* Activity Timeline */}
            <div className="bg-[#FAF6EC] p-6 rounded-[3px] border border-[#2C2621]">
              <h3 className="font-editorial text-xl font-bold text-[#1E1B18] mb-4 border-b border-[#D2C8B4] pb-2">
                Recent Care Events
              </h3>
              {activities.length === 0 ? (
                <p className="text-[#575046] italic">No recent activity recorded.</p>
              ) : (
                <div className="divide-y divide-[#D2C8B4]">
                  {activities.slice(0, 10).map((act, i) => (
                    <div key={i} className="py-3.5 flex items-start gap-4">
                      <Activity className="w-4 h-4 mt-1.5 text-[#1B4332] shrink-0" aria-hidden="true" />
                      <div className="flex-1">
                        <p className="font-semibold text-[#1E1B18] text-base">{act.title || act.action}</p>
                        <p className="font-ledger-mono text-xs text-[#575046] mt-0.5">
                          {act.actorName || 'System'} · {new Date(act.timestamp || act.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Medicines & Stock */}
        {activeTab === 'medications' && (
          <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4 border-b border-[#D2C8B4] pb-3">
              <h2 className="font-editorial text-2xl font-bold text-[#1E1B18]">Current Medications</h2>
              <Button
                onClick={() => {
                  setFormErrors({});
                  setAddMedModalOpen(true);
                }}
                className="gap-2"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Prescription
              </Button>
            </div>

            {medications.length === 0 ? (
              <div className="p-8 text-center bg-[#FAF6EC] rounded-[3px] border border-[#2C2621]">
                <Pill className="w-10 h-10 text-[#575046] mx-auto mb-2" aria-hidden="true" />
                <p className="font-editorial text-xl font-bold text-[#1E1B18]">No active medications yet.</p>
                <p className="text-sm text-[#575046] mt-1">
                  Add a prescription to begin tracking doses and inventory.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {medications.map((med) => {
                  const low = isLowStock(med.stockCount, med.refillThreshold);
                  const dailyDoses = Array.isArray(med.timesOfDay) ? med.timesOfDay.length : 1;
                  const daysSupply = calculateDaysOfSupply(med.stockCount, dailyDoses);

                  return (
                    <div
                      key={med.id}
                      className="bg-[#FAF6EC] p-6 rounded-[3px] border border-[#2C2621] flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="font-editorial text-xl font-bold text-[#1E1B18]">{med.name}</span>
                          <Badge variant={med.criticality === 'CRITICAL' ? 'critical' : 'default'}>
                            {med.criticality}
                          </Badge>
                        </div>
                        <p className="text-base text-[#1E1B18] font-medium mb-1">
                          Strength: <span className="font-ledger-mono">{med.strength}</span> · {med.form}
                        </p>
                        <p className="font-ledger-mono text-xs text-[#575046] mb-3">
                          Times: {Array.isArray(med.timesOfDay) ? med.timesOfDay.join(', ') : med.timesOfDay}
                        </p>
                        {med.instructions && (
                          <p className="text-sm text-[#3D3730] bg-[#FBF8F1] p-3 rounded-[3px] border border-[#C6BBA5] mb-4">
                            {med.instructions}
                          </p>
                        )}
                      </div>

                      <div className="border-t border-[#D2C8B4] pt-4 flex items-center justify-between gap-3">
                        <div>
                          <span className="font-ledger-mono text-xs text-[#575046] uppercase font-semibold">
                            Inventory
                          </span>
                          <p className="font-ledger-mono text-base font-bold text-[#1E1B18]">
                            {med.stockCount} units (~{daysSupply === Infinity ? 0 : daysSupply}d)
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {low ? (
                            <Badge variant="warning" className="gap-1">
                              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                              Refill Needed
                            </Badge>
                          ) : (
                            <Badge variant="success">Stock Good</Badge>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setStockModalMed(med);
                              setNewStockCount(med.stockCount);
                            }}
                            className="p-2.5 rounded-[3px] border border-[#2C2621] bg-[#FBF8F1] hover:bg-[#EFE8D7] text-[#1E1B18]"
                            title="Adjust Stock Count"
                            aria-label={`Adjust stock count for ${med.name}`}
                          >
                            <Edit2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Appointments */}
        {activeTab === 'appointments' && (
          <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4 border-b border-[#D2C8B4] pb-3">
              <h2 className="font-editorial text-2xl font-bold text-[#1E1B18]">Doctor Appointments</h2>
              <Button
                onClick={() => {
                  setFormErrors({});
                  setAddApptModalOpen(true);
                }}
                className="gap-2"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Schedule Appointment
              </Button>
            </div>

            {appointments.length === 0 ? (
              <div className="p-8 text-center bg-[#FAF6EC] rounded-[3px] border border-[#2C2621]">
                <Calendar className="w-10 h-10 text-[#575046] mx-auto mb-2" aria-hidden="true" />
                <p className="font-editorial text-xl font-bold text-[#1E1B18]">No scheduled appointments.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#D2C8B4] bg-[#FAF6EC] rounded-[3px] border border-[#2C2621]">
                {appointments.map((appt) => (
                  <div key={appt.id} className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h3 className="font-editorial text-xl font-bold text-[#1E1B18]">{appt.title}</h3>
                          {appt.isPrivate && <Badge variant="outline">Private</Badge>}
                        </div>
                        <p className="text-[#3D3730] text-base mt-0.5">
                          Doctor: {appt.doctorName} {appt.clinicName ? `· ${appt.clinicName}` : ''}
                        </p>
                        <p className="font-ledger-mono text-xs text-[#575046] mt-1">
                          Scheduled: {new Date(appt.startsAt || appt.scheduledAt || Date.now()).toLocaleString()} · Travel Buffer: {appt.travelMinutes} mins
                        </p>
                      </div>
                    </div>
                    {appt.questionsToAsk && (
                      <div className="bg-[#FBF8F1] p-3.5 rounded-[3px] border border-[#C6BBA5] mt-3 text-sm text-[#1E1B18]">
                        <span className="font-bold">Questions for Doctor: </span>
                        {appt.questionsToAsk}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Care Notes */}
        {activeTab === 'notes' && (
          <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4 border-b border-[#D2C8B4] pb-3">
              <h2 className="font-editorial text-2xl font-bold text-[#1E1B18]">Care Notes</h2>
              <Button
                onClick={() => {
                  setFormErrors({});
                  setAddNoteModalOpen(true);
                }}
                className="gap-2"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Note
              </Button>
            </div>

            {careNotes.length === 0 ? (
              <div className="p-8 text-center bg-[#FAF6EC] rounded-[3px] border border-[#2C2621]">
                <FileText className="w-10 h-10 text-[#575046] mx-auto mb-2" aria-hidden="true" />
                <p className="font-editorial text-xl font-bold text-[#1E1B18]">No care notes yet.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#D2C8B4] bg-[#FAF6EC] rounded-[3px] border border-[#2C2621]">
                {careNotes.map((note) => (
                  <div key={note.id} className="p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className="font-bold text-[#1E1B18] text-base">
                        {note.author?.name || 'Care Circle Member'}
                      </span>
                      <div className="flex items-center gap-2.5">
                        {note.isPrivate && <Badge variant="outline">Private</Badge>}
                        <span className="font-ledger-mono text-xs text-[#575046]">
                          {new Date(note.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <p className="text-[#1E1B18] text-base leading-relaxed">{note.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Care Circle */}
        {activeTab === 'circle' && (
          <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4 border-b border-[#D2C8B4] pb-3">
              <h2 className="font-editorial text-2xl font-bold text-[#1E1B18]">Care Circle Members</h2>
              {isOwner && (
                <Button
                  onClick={() => {
                    setFormErrors({});
                    setInviteModalOpen(true);
                  }}
                  className="gap-2"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Invite Caregiver
                </Button>
              )}
            </div>

            <div className="divide-y divide-[#D2C8B4] bg-[#FAF6EC] rounded-[3px] border border-[#2C2621] overflow-hidden">
              {members.map((member) => {
                const isPending = member.status === 'INVITED';
                return (
                  <div key={member.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-3 mb-1">
                        <span className="font-editorial text-lg font-bold text-[#1E1B18]">
                          {member.user?.name || member.user?.email || 'Invited User'}
                        </span>
                        <Badge variant={member.role === 'OWNER' ? 'success' : isPending ? 'warning' : 'default'}>
                          {member.role} {isPending ? '(Pending Confirmation)' : ''}
                        </Badge>
                      </div>
                      <p className="text-sm text-[#575046]">{member.user?.email}</p>
                      <p className="font-ledger-mono text-xs text-[#575046] mt-1">
                        Scopes: {Array.isArray(member.scopes) ? member.scopes.join(', ') : 'Standard'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isOwner && isPending && (
                        <button
                          type="button"
                          onClick={() => {
                            setElderConfirmMemberModal(member);
                            setElderConfirmScopes(member.scopes || {});
                          }}
                          className="text-sm font-bold text-[#1B4332] bg-[#E7F0EA] hover:bg-[#D9E7DD] px-3.5 py-2 rounded-[3px] border border-[#9BB9A7] min-h-[44px] flex items-center gap-1.5"
                        >
                          <Check className="w-4 h-4" aria-hidden="true" />
                          Elder Confirm
                        </button>
                      )}
                      {isOwner && !isPending && member.role !== 'OWNER' && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setScopeModalMember(member);
                              setEditScopes(member.scopes || {});
                            }}
                            className="text-sm font-semibold text-[#1E1B18] bg-[#FBF8F1] hover:bg-[#EFE8D7] px-3.5 py-2 rounded-[3px] border border-[#2C2621] min-h-[44px]"
                          >
                            Edit Scopes
                          </button>
                          <button
                            type="button"
                            onClick={() => setTransferOwnershipTarget(member)}
                            className="text-sm font-semibold text-[#7D4A10] bg-[#FAF0DC] hover:bg-[#F3E2C1] px-3.5 py-2 rounded-[3px] border border-[#C29B57] min-h-[44px]"
                          >
                            Transfer Ownership
                          </button>
                        </>
                      )}
                      {isOwner && member.role !== 'OWNER' && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(member.id)}
                          className="text-sm font-semibold text-[#8E2D14] hover:bg-[#F5E1DA] bg-[#FAF0EC] px-3.5 py-2 rounded-[3px] border border-[#A63A1E] min-h-[44px]"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 6: Audit Trail */}
        {activeTab === 'audit' && (
          <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4 border-b border-[#D2C8B4] pb-3">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-[#1E1B18]">Security &amp; Audit Log</h2>
                <p className="text-[#575046] text-sm mt-0.5">
                  Immutable, append-only record of every health data action and security event.
                </p>
              </div>
              <button
                type="button"
                onClick={loadAuditLogs}
                disabled={loadingAuditLogs}
                className="px-4 py-2 rounded-[3px] bg-[#EFE8D7] hover:bg-[#E5DCC7] border border-[#2C2621] text-[#1E1B18] font-bold text-sm flex items-center gap-2 min-h-[44px]"
              >
                <RefreshCw className={`w-4 h-4 ${loadingAuditLogs ? 'animate-spin' : ''}`} aria-hidden="true" />
                Refresh Logs
              </button>
            </div>

            <div className="bg-[#FAF6EC] rounded-[3px] border border-[#2C2621] overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F3EDE0] border-b border-[#2C2621] text-[#1E1B18]">
                  <tr>
                    <th className="py-3 px-4 font-bold">Timestamp</th>
                    <th className="py-3 px-4 font-bold">Action</th>
                    <th className="py-3 px-4 font-bold">Entity</th>
                    <th className="py-3 px-4 font-bold">Actor</th>
                    <th className="py-3 px-4 font-bold">IP (HMAC)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D2C8B4] text-[#3D3730]">
                  {auditLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[#575046] italic">
                        {loadingAuditLogs ? 'Loading audit records...' : 'No audit events recorded yet.'}
                      </td>
                    </tr>
                  ) : (
                    auditLogs.map((log: any, i: number) => (
                      <tr key={log.id || i} className="hover:bg-[#F3EDE0]/60">
                        <td className="py-3 px-4 font-ledger-mono text-xs">
                          {new Date(log.createdAt || log.timestamp).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#1E1B18]">{log.action}</td>
                        <td className="py-3 px-4">{log.entityType || log.entityId || 'Record'}</td>
                        <td className="py-3 px-4">
                          {log.actorRole ? `${log.actorRole} (${log.actorUserId || 'User'})` : (log.actorName || log.actorUserId || 'User')}
                        </td>
                        <td className="py-3 px-4 font-ledger-mono text-xs">{log.ipHMAC || log.ip || '127.0.0.1'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal: Add Medication */}
        {addMedModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-med-title"
            className="fixed inset-0 bg-[#1E1B18]/65 z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <div className="bg-[#FBF8F1] rounded-[4px] max-w-lg w-full p-6 sm:p-8 border-2 border-[#2C2621] shadow-[0_14px_36px_rgba(30,27,24,0.25)]">
              <h3 id="add-med-title" className="font-editorial text-2xl font-bold text-[#1E1B18] mb-4">
                Add Prescription
              </h3>

              {formErrors.general && (
                <div role="alert" aria-live="assertive" className="mb-4 p-3 bg-[#FAF0EC] border border-[#A63A1E] text-[#8E2D14] text-sm font-bold rounded-[3px]">
                  {formErrors.general}
                </div>
              )}

              <form onSubmit={handleAddMedication} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#1E1B18] mb-1">Medication Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Telmisartan"
                    value={medForm.name}
                    onChange={(e) => setMedForm({ ...medForm, name: e.target.value })}
                    className="w-full p-3 bg-[#FAF6EC] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                  />
                  {formErrors.name && <p className="text-[#A63A1E] text-xs mt-1">{formErrors.name}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#1E1B18] mb-1">Strength</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 40 mg"
                      value={medForm.strength}
                      onChange={(e) => setMedForm({ ...medForm, strength: e.target.value })}
                      className="w-full p-3 bg-[#FAF6EC] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#1E1B18] mb-1">Form</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Tablet"
                      value={medForm.form}
                      onChange={(e) => setMedForm({ ...medForm, form: e.target.value })}
                      className="w-full p-3 bg-[#FAF6EC] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#1E1B18] mb-1">Criticality</label>
                    <select
                      value={medForm.criticality}
                      onChange={(e) => setMedForm({ ...medForm, criticality: e.target.value as any })}
                      className="w-full p-3 bg-[#FAF6EC] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                    >
                      <option value="STANDARD">STANDARD</option>
                      <option value="CRITICAL">CRITICAL</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#1E1B18] mb-1">Times of Day (HH:MM)</label>
                    <input
                      type="text"
                      required
                      placeholder="08:00, 20:00"
                      value={medForm.timesOfDay}
                      onChange={(e) => setMedForm({ ...medForm, timesOfDay: e.target.value })}
                      className="w-full p-3 font-ledger-mono bg-[#FAF6EC] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#1E1B18] mb-1">Initial Stock Count</label>
                    <input
                      type="number"
                      min="0"
                      value={medForm.stockCount}
                      onChange={(e) => setMedForm({ ...medForm, stockCount: Number(e.target.value) })}
                      className="w-full p-3 font-ledger-mono bg-[#FAF6EC] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#1E1B18] mb-1">Refill Alert Threshold</label>
                    <input
                      type="number"
                      min="0"
                      value={medForm.refillThreshold}
                      onChange={(e) => setMedForm({ ...medForm, refillThreshold: Number(e.target.value) })}
                      className="w-full p-3 font-ledger-mono bg-[#FAF6EC] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1E1B18] mb-1">Instructions</label>
                  <input
                    type="text"
                    placeholder="Take with a full glass of water after meals"
                    value={medForm.instructions}
                    onChange={(e) => setMedForm({ ...medForm, instructions: e.target.value })}
                    className="w-full p-3 bg-[#FAF6EC] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setAddMedModalOpen(false)}
                    className="flex-1 py-3 px-4 rounded-[4px] border border-[#2C2621] bg-[#EFE8D7] hover:bg-[#E5DCC7] font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="flex-1 py-3 px-4 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] disabled:opacity-50 text-[#FBF8F1] border border-[#0F291E] font-semibold"
                  >
                    {formSubmitting ? 'Saving...' : 'Save Medication'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Adjust Stock */}
        {stockModalMed && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="adjust-stock-title"
            className="fixed inset-0 bg-[#1E1B18]/65 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-[#FBF8F1] rounded-[4px] max-w-md w-full p-6 border-2 border-[#2C2621] shadow-[0_14px_36px_rgba(30,27,24,0.25)]">
              <h3 id="adjust-stock-title" className="font-editorial text-xl font-bold text-[#1E1B18] mb-2">
                Adjust Stock: {stockModalMed.name}
              </h3>
              <p className="text-sm text-[#575046] mb-4">
                Enter the new verified physical count for this medicine.
              </p>

              {formErrors.general && (
                <div role="alert" aria-live="assertive" className="mb-4 text-[#A63A1E] text-sm font-bold">
                  {formErrors.general}
                </div>
              )}

              <form onSubmit={handleAdjustStock} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#1E1B18] mb-1">
                    Current Quantity on Hand
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newStockCount}
                    onChange={(e) => setNewStockCount(Number(e.target.value))}
                    className="w-full p-3 font-ledger-mono text-2xl font-bold text-center bg-[#FAF6EC] border border-[#2C2621] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStockModalMed(null)}
                    className="flex-1 py-3 px-4 rounded-[4px] border border-[#2C2621] bg-[#EFE8D7] hover:bg-[#E5DCC7] font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="flex-1 py-3 px-4 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] disabled:opacity-50 text-[#FBF8F1] border border-[#0F291E] font-semibold"
                  >
                    {formSubmitting ? 'Updating...' : 'Update Stock'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Add Appointment */}
        {addApptModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-appt-title"
            className="fixed inset-0 bg-[#1E1B18]/65 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-[#FBF8F1] rounded-[4px] max-w-lg w-full p-6 sm:p-8 border-2 border-[#2C2621] shadow-[0_14px_36px_rgba(30,27,24,0.25)]">
              <h3 id="add-appt-title" className="font-editorial text-2xl font-bold text-[#1E1B18] mb-4">
                Schedule Appointment
              </h3>

              {formErrors.general && (
                <div role="alert" aria-live="assertive" className="mb-4 p-3 bg-[#FAF0EC] border border-[#A63A1E] text-[#8E2D14] text-sm font-bold rounded-[3px]">
                  {formErrors.general}
                </div>
              )}

              <form onSubmit={handleAddAppointment} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#1E1B18] mb-1">Appointment Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Cardiology Follow-Up"
                    value={apptForm.title}
                    onChange={(e) => setApptForm({ ...apptForm, title: e.target.value })}
                    className="w-full p-3 bg-[#FAF6EC] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#1E1B18] mb-1">Doctor Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Dr. Anand Kulkarni"
                      value={apptForm.doctorName}
                      onChange={(e) => setApptForm({ ...apptForm, doctorName: e.target.value })}
                      className="w-full p-3 bg-[#FAF6EC] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#1E1B18] mb-1">Clinic / Hospital</label>
                    <input
                      type="text"
                      placeholder="Ruby Hall OPD"
                      value={apptForm.clinicName}
                      onChange={(e) => setApptForm({ ...apptForm, clinicName: e.target.value })}
                      className="w-full p-3 bg-[#FAF6EC] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#1E1B18] mb-1">Date &amp; Time</label>
                    <input
                      type="datetime-local"
                      required
                      value={apptForm.scheduledAt}
                      onChange={(e) => setApptForm({ ...apptForm, scheduledAt: e.target.value })}
                      className="w-full p-3 bg-[#FAF6EC] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#1E1B18] mb-1">Travel Buffer (Mins)</label>
                    <input
                      type="number"
                      min="0"
                      value={apptForm.travelMinutes}
                      onChange={(e) => setApptForm({ ...apptForm, travelMinutes: Number(e.target.value) })}
                      className="w-full p-3 font-ledger-mono bg-[#FAF6EC] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1E1B18] mb-1">Questions to Ask Doctor</label>
                  <textarea
                    rows={2}
                    placeholder="Questions, symptoms to report, recent blood pressure readings..."
                    value={apptForm.questionsToAsk}
                    onChange={(e) => setApptForm({ ...apptForm, questionsToAsk: e.target.value })}
                    className="w-full p-3 bg-[#FAF6EC] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="appt-private"
                    checked={apptForm.isPrivate}
                    onChange={(e) => setApptForm({ ...apptForm, isPrivate: e.target.checked })}
                    className="w-4 h-4 accent-[#1B4332] rounded-[2px] border-[#8C806E]"
                  />
                  <label htmlFor="appt-private" className="text-sm font-medium text-[#1E1B18]">
                    Mark as private (visible only to OWNER and members with private scope)
                  </label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setAddApptModalOpen(false)}
                    className="flex-1 py-3 px-4 rounded-[4px] border border-[#2C2621] bg-[#EFE8D7] hover:bg-[#E5DCC7] font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="flex-1 py-3 px-4 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] disabled:opacity-50 text-[#FBF8F1] border border-[#0F291E] font-semibold"
                  >
                    {formSubmitting ? 'Scheduling...' : 'Confirm Appointment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Add Note */}
        {addNoteModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-note-title"
            className="fixed inset-0 bg-[#1E1B18]/65 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-[#FBF8F1] rounded-[4px] max-w-lg w-full p-6 sm:p-8 border-2 border-[#2C2621] shadow-[0_14px_36px_rgba(30,27,24,0.25)]">
              <h3 id="add-note-title" className="font-editorial text-2xl font-bold text-[#1E1B18] mb-4">
                Add Care Note
              </h3>

              {formErrors.general && (
                <div role="alert" aria-live="assertive" className="mb-4 text-[#A63A1E] text-sm font-bold">
                  {formErrors.general}
                </div>
              )}

              <form onSubmit={handleAddNote} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#1E1B18] mb-1">Daily Note</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Record observations, appetite, vitals, mobility, mood..."
                    value={noteForm.body}
                    onChange={(e) => setNoteForm({ ...noteForm, body: e.target.value })}
                    className="w-full p-3 bg-[#FAF6EC] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="note-private"
                    checked={noteForm.isPrivate}
                    onChange={(e) => setNoteForm({ ...noteForm, isPrivate: e.target.checked })}
                    className="w-4 h-4 accent-[#1B4332] rounded-[2px] border-[#8C806E]"
                  />
                  <label htmlFor="note-private" className="text-sm font-medium text-[#1E1B18]">
                    Private note (visible only to members with private items permission)
                  </label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setAddNoteModalOpen(false)}
                    className="flex-1 py-3 px-4 rounded-[4px] border border-[#2C2621] bg-[#EFE8D7] hover:bg-[#E5DCC7] font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="flex-1 py-3 px-4 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] disabled:opacity-50 text-[#FBF8F1] border border-[#0F291E] font-semibold"
                  >
                    {formSubmitting ? 'Saving...' : 'Add Note'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Invite Care Circle Member */}
        {inviteModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="invite-title"
            className="fixed inset-0 bg-[#1E1B18]/65 z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <div className="bg-[#FBF8F1] rounded-[4px] max-w-lg w-full p-6 sm:p-8 border-2 border-[#2C2621] shadow-[0_14px_36px_rgba(30,27,24,0.25)]">
              <h3 id="invite-title" className="font-editorial text-2xl font-bold text-[#1E1B18] mb-4">
                Invite Care Circle Member
              </h3>

              {formErrors.general && (
                <div role="alert" aria-live="assertive" className="mb-4 p-3 bg-[#FAF0EC] border border-[#A63A1E] text-[#8E2D14] text-sm font-bold rounded-[3px]">
                  {formErrors.general}
                </div>
              )}

              <form onSubmit={handleInviteMember} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#1E1B18] mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="caregiver@family.org"
                    value={inviteForm.email}
                    onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                    className="w-full p-3 bg-[#FAF6EC] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1E1B18] mb-1">Role</label>
                  <select
                    value={inviteForm.role}
                    onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
                    className="w-full p-3 bg-[#FAF6EC] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none"
                  >
                    <option value="CAREGIVER">CAREGIVER (Can log doses, notes, manage appointments)</option>
                    <option value="FAMILY">FAMILY (View-only for schedule, notes, adherence)</option>
                    <option value="EMERGENCY_VIEWER">EMERGENCY_VIEWER (Emergency card view only)</option>
                  </select>
                </div>

                <div className="space-y-2 border-t border-[#D2C8B4] pt-3">
                  <span className="block text-sm font-semibold text-[#1E1B18]">Permissions (Scopes)</span>
                  <label className="flex items-center gap-2 text-sm text-[#1E1B18]">
                    <input
                      type="checkbox"
                      checked={inviteForm.scopeManageMeds}
                      onChange={(e) => setInviteForm({ ...inviteForm, scopeManageMeds: e.target.checked })}
                      className="w-4 h-4 accent-[#1B4332] rounded-[2px]"
                    />
                    Manage Medications &amp; Record Doses
                  </label>
                  <label className="flex items-center gap-2 text-sm text-[#1E1B18]">
                    <input
                      type="checkbox"
                      checked={inviteForm.scopeManageAppts}
                      onChange={(e) => setInviteForm({ ...inviteForm, scopeManageAppts: e.target.checked })}
                      className="w-4 h-4 accent-[#1B4332] rounded-[2px]"
                    />
                    Manage Doctor Appointments
                  </label>
                  <label className="flex items-center gap-2 text-sm text-[#1E1B18]">
                    <input
                      type="checkbox"
                      checked={inviteForm.scopeWriteNotes}
                      onChange={(e) => setInviteForm({ ...inviteForm, scopeWriteNotes: e.target.checked })}
                      className="w-4 h-4 accent-[#1B4332] rounded-[2px]"
                    />
                    Create Care Notes
                  </label>
                  <label className="flex items-center gap-2 text-sm text-[#1E1B18]">
                    <input
                      type="checkbox"
                      checked={inviteForm.scopeViewPrivate}
                      onChange={(e) => setInviteForm({ ...inviteForm, scopeViewPrivate: e.target.checked })}
                      className="w-4 h-4 accent-[#1B4332] rounded-[2px]"
                    />
                    View Private Notes &amp; Appointments
                  </label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setInviteModalOpen(false)}
                    className="flex-1 py-3 px-4 rounded-[4px] border border-[#2C2621] bg-[#EFE8D7] hover:bg-[#E5DCC7] font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="flex-1 py-3 px-4 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] disabled:opacity-50 text-[#FBF8F1] border border-[#0F291E] font-semibold"
                  >
                    {formSubmitting ? 'Sending...' : 'Send Invitation'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Edit Member Scopes */}
        {scopeModalMember && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 bg-[#1E1B18]/65 z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <div className="bg-[#FBF8F1] rounded-[4px] max-w-lg w-full p-6 sm:p-8 border-2 border-[#2C2621] shadow-[0_14px_36px_rgba(30,27,24,0.25)] space-y-5">
              <h3 className="font-editorial text-2xl font-bold text-[#1E1B18]">
                Edit Scopes: {scopeModalMember.user?.name || scopeModalMember.user?.email}
              </h3>
              <p className="text-sm text-[#575046]">
                Adjust granular permissions for this member. Changes take effect on their next API request.
              </p>

              <div className="space-y-3 bg-[#F3EDE0] p-4 rounded-[3px] border border-[#C6BBA5]">
                {[
                  { key: 'manage_medications', label: 'Manage Medications & Record Doses' },
                  { key: 'view_medications', label: 'View Medications Schedule' },
                  { key: 'manage_appointments', label: 'Manage Appointments' },
                  { key: 'view_appointments', label: 'View Appointments' },
                  { key: 'write_notes', label: 'Create Care Notes' },
                  { key: 'view_notes', label: 'View Care Notes' },
                  { key: 'view_private_items', label: 'View Private Notes & Appointments' },
                ].map(({ key, label }) => (
                  <label key={key} className="flex items-center gap-3 text-sm font-semibold text-[#1E1B18] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!editScopes[key]}
                      onChange={(e) => setEditScopes((prev) => ({ ...prev, [key]: e.target.checked }))}
                      className="w-5 h-5 accent-[#1B4332] rounded-[2px] border-[#8C806E]"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setScopeModalMember(null)}
                  className="flex-1 py-3 px-4 rounded-[4px] border border-[#2C2621] bg-[#EFE8D7] hover:bg-[#E5DCC7] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveScopes}
                  className="flex-1 py-3 px-4 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-[#FBF8F1] border border-[#0F291E] font-semibold"
                >
                  Save Scopes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Elder Confirmation for Pending Member */}
        {elderConfirmMemberModal && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 bg-[#1E1B18]/65 z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <div className="bg-[#FBF8F1] rounded-[4px] max-w-lg w-full p-6 sm:p-8 border-2 border-[#2C2621] shadow-[0_14px_36px_rgba(30,27,24,0.25)] space-y-5">
              <h3 className="font-editorial text-2xl font-bold text-[#1E1B18]">
                Confirm Care Circle Member
              </h3>
              <p className="text-sm text-[#575046]">
                <strong className="text-[#1E1B18]">
                  {elderConfirmMemberModal.user?.name || elderConfirmMemberModal.user?.email}
                </strong>{' '}
                has accepted the invitation. Please confirm their role ({elderConfirmMemberModal.role}) and permissions before granting access:
              </p>

              <div className="space-y-3 bg-[#F3EDE0] p-4 rounded-[3px] border border-[#C6BBA5]">
                {[
                  { key: 'manage_medications', label: 'Manage Medications & Record Doses' },
                  { key: 'view_medications', label: 'View Medications Schedule' },
                  { key: 'manage_appointments', label: 'Manage Appointments' },
                  { key: 'view_appointments', label: 'View Appointments' },
                  { key: 'write_notes', label: 'Create Care Notes' },
                  { key: 'view_notes', label: 'View Care Notes' },
                  { key: 'view_private_items', label: 'View Private Notes & Appointments' },
                ].map(({ key, label }) => (
                  <label key={key} className="flex items-center gap-3 text-sm font-semibold text-[#1E1B18] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!elderConfirmScopes[key]}
                      onChange={(e) => setElderConfirmScopes((prev) => ({ ...prev, [key]: e.target.checked }))}
                      className="w-5 h-5 accent-[#1B4332] rounded-[2px] border-[#8C806E]"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setElderConfirmMemberModal(null)}
                  className="flex-1 py-3 px-4 rounded-[4px] border border-[#2C2621] bg-[#EFE8D7] hover:bg-[#E5DCC7] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmMember(elderConfirmMemberModal.id, elderConfirmScopes)}
                  className="flex-1 py-3 px-4 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-[#FBF8F1] border border-[#0F291E] font-semibold"
                >
                  Confirm &amp; Grant Access
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Transfer Ownership */}
        {transferOwnershipTarget && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 bg-[#1E1B18]/65 z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <div className="bg-[#FBF8F1] rounded-[4px] max-w-lg w-full p-6 sm:p-8 border-2 border-[#2C2621] shadow-[0_14px_36px_rgba(30,27,24,0.25)] space-y-5">
              <h3 className="font-editorial text-2xl font-bold text-[#8E2D14]">
                Transfer Profile Ownership
              </h3>
              <p className="text-base text-[#1E1B18] leading-relaxed">
                Are you sure you want to transfer primary ownership of <strong>{elderDisplayName}</strong> to{' '}
                <strong>{transferOwnershipTarget.user?.name || transferOwnershipTarget.user?.email}</strong>?
              </p>
              <div className="p-4 rounded-[3px] bg-[#FAF0EC] border border-[#A63A1E] text-[#8E2D14] text-sm">
                The new owner will receive full administrative control over this profile, its care circle members, and sensitive settings.
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setTransferOwnershipTarget(null)}
                  className="flex-1 py-3 px-4 rounded-[4px] border border-[#2C2621] bg-[#EFE8D7] hover:bg-[#E5DCC7] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleTransferOwnership(transferOwnershipTarget.id)}
                  className="flex-1 py-3 px-4 rounded-[4px] bg-[#A63A1E] hover:bg-[#8C2F17] text-[#FBF8F1] border border-[#7A2712] font-semibold"
                >
                  Confirm Ownership Transfer
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Accessible Radix Confirm Dialog for Emergency Code Rotation */}
        <ConfirmDialog
          open={rotateConfirmOpen}
          onOpenChange={setRotateConfirmOpen}
          title="Rotate Emergency Access Code"
          description="Are you sure you want to rotate the emergency access code? The existing emergency QR code and numeric access code will immediately become invalid."
          confirmLabel="Rotate Code"
          onConfirm={executeRotateEmergencyCode}
          variant="warning"
        />

        {/* Accessible Radix Confirm Dialog for Member Removal */}
        <ConfirmDialog
          open={!!removeMemberTarget}
          onOpenChange={(open) => !open && setRemoveMemberTarget(null)}
          title="Remove Care Circle Member"
          description="Are you sure you want to remove this member from the Care Circle? They will immediately lose access to medications, health records, and emergency alerts."
          confirmLabel="Remove Member"
          onConfirm={executeRemoveMember}
          variant="danger"
        />
      </div>
    </div>
  );
}
