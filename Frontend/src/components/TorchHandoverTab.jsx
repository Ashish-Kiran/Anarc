import React, { useState, useEffect } from "react";
import {
  getAllLegacyMilestones,
  createLegacyMilestone,
  updateLegacyMilestone,
  deleteLegacyMilestone,
  getAllTeamMembers,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
  performTorchHandover,
} from "../firebase/dbService";
import {
  Flame,
  Users,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Plus,
  Trash2,
  Edit3,
  Camera,
  ArrowRight,
  ArrowLeft,
  X,
  ExternalLink,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

// Cloudinary upload helper
async function uploadToCloudinary(file) {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const preset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", preset);
  body.append("folder", "Anarc/handover");

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "Image upload failed");
  return data.secure_url;
}

export default function TorchHandoverTab() {
  const [subTab, setSubTab] = useState("roster"); // "roster" | "legacy"
  const [teamMembers, setTeamMembers] = useState([]);
  const [legacyMilestones, setLegacyMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Handover Wizard Modal State: null | "warning" | "photo" | "members" | "review"
  const [wizardStep, setWizardStep] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState("");
  const [successToast, setSuccessToast] = useState("");

  // Wizard Data: Outgoing Legacy Batch
  const [outgoingBatch, setOutgoingBatch] = useState({
    yearRange: "",
    tag: "ARCHIVED BATCH",
    title: "",
    tagline: "",
    description: "",
    photo: "",
    photoCaption: "",
    membersCount: "",
  });

  // Wizard Data: Incoming Team Members
  const [incomingMembers, setIncomingMembers] = useState([
    {
      name: "",
      role: "ANARC President",
      image: "",
      instagram: "",
      linkedin: "",
      github: "",
    },
    {
      name: "",
      role: "Technical Lead",
      image: "",
      instagram: "",
      linkedin: "",
      github: "",
    },
  ]);

  // Uploading state tracking
  const [uploadingLegacyPhoto, setUploadingLegacyPhoto] = useState(false);
  const [uploadingMemberPhoto, setUploadingMemberPhoto] = useState({});

  // Direct Edit Modals
  const [editMemberModal, setEditMemberModal] = useState(null);
  const [editLegacyModal, setEditLegacyModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null); // { type: "team"|"legacy", id: string, name: string }

  // Load Team & Legacy Data
  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [membersData, legacyData] = await Promise.all([
        getAllTeamMembers(),
        getAllLegacyMilestones(),
      ]);
      setTeamMembers(membersData);
      setLegacyMilestones(legacyData);
    } catch (err) {
      console.error("Error loading handover data:", err);
      setError("Failed to load handover records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Auto-calculate the last completing year range (User cannot change this as requested)
  const calculateAutoYearRange = () => {
    const currentYear = new Date().getFullYear();
    // E.g. "2025 - 26"
    return `${currentYear - 1} - ${String(currentYear).slice(-2)}`;
  };

  // Launch the Handover Wizard starting with the Warning Modal
  const initiateHandover = () => {
    const autoRange = calculateAutoYearRange();
    setOutgoingBatch({
      yearRange: autoRange,
      tag: `CLASS OF ${autoRange}`,
      title: `The Outgoing Cohort (${autoRange})`,
      tagline: "Leading breakthroughs in robotics and mentoring the next generation.",
      description: `Completed a stellar tenure marked by hardware advancements, campus workshops, and passing down the torch of innovation to the incoming leadership.`,
      photo: "",
      photoCaption: `ANARC Core Team & Research Cohort ${autoRange}`,
      membersCount: `${incomingMembers.length > 0 ? incomingMembers.length : 30}+ Members`,
    });
    setIncomingMembers([
      {
        name: "",
        role: "ANARC President",
        image: "",
        instagram: "",
        linkedin: "",
        github: "",
      },
      {
        name: "",
        role: "Technical Lead",
        image: "",
        instagram: "",
        linkedin: "",
        github: "",
      },
    ]);
    setActionError("");
    setWizardStep("warning"); // First show warning modal
  };

  // Upload group photo for the completing year
  const handleLegacyPhotoUpload = async (file) => {
    if (!file) return;
    setUploadingLegacyPhoto(true);
    setActionError("");
    try {
      const url = await uploadToCloudinary(file);
      setOutgoingBatch((prev) => ({ ...prev, photo: url }));
    } catch (err) {
      setActionError(err.message || "Photo upload failed");
    } finally {
      setUploadingLegacyPhoto(false);
    }
  };

  // Upload photo for a specific incoming member in the wizard
  const handleIncomingMemberPhotoUpload = async (index, file) => {
    if (!file) return;
    setUploadingMemberPhoto((prev) => ({ ...prev, [index]: true }));
    setActionError("");
    try {
      const url = await uploadToCloudinary(file);
      setIncomingMembers((prev) => {
        const updated = [...prev];
        updated[index] = { ...updated[index], image: url };
        return updated;
      });
    } catch (err) {
      setActionError(err.message || "Member photo upload failed");
    } finally {
      setUploadingMemberPhoto((prev) => ({ ...prev, [index]: false }));
    }
  };

  // Dynamic members management in Wizard
  const addIncomingMemberField = () => {
    setIncomingMembers((prev) => [
      ...prev,
      {
        name: "",
        role: "Executive Member",
        image: "",
        instagram: "",
        linkedin: "",
        github: "",
      },
    ]);
  };

  const removeIncomingMemberField = (index) => {
    if (incomingMembers.length <= 1) {
      setActionError("At least one team member is required.");
      return;
    }
    setIncomingMembers((prev) => prev.filter((_, i) => i !== index));
  };

  const updateIncomingMemberField = (index, field, value) => {
    setIncomingMembers((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  // Validate Step 2 (Group Photo)
  const handleNextFromPhoto = () => {
    if (!outgoingBatch.photo) {
      setActionError("Please upload the official group photograph of the completing year before continuing.");
      return;
    }
    setActionError("");
    setWizardStep("members");
  };

  // Validate Step 3 (Incoming Members)
  const handleNextFromMembers = () => {
    for (let i = 0; i < incomingMembers.length; i++) {
      const m = incomingMembers[i];
      if (!m.name.trim()) {
        setActionError(`Member #${i + 1} is missing a Name. Name is mandatory.`);
        return;
      }
      if (!m.role.trim()) {
        setActionError(`Member #${i + 1} (${m.name}) is missing a Role. Role is mandatory.`);
        return;
      }
    }
    setActionError("");
    setWizardStep("review");
  };

  // Commit the Torch Handover
  const handleCommitHandover = async () => {
    setSubmitting(true);
    setActionError("");
    try {
      await performTorchHandover({
        legacyData: outgoingBatch,
        newTeamMembers: incomingMembers,
      });

      setWizardStep(null);
      setSuccessToast(
        `🎉 Torch Handover successfully committed! Batch ${outgoingBatch.yearRange} has been archived in Legacy, and the Team page now features the new executive roster.`
      );
      setTimeout(() => setSuccessToast(""), 8000);
      await loadData();
    } catch (err) {
      console.error("Torch Handover commit error:", err);
      setActionError(err.message || "Failed to commit torch handover. Please check permissions.");
    } finally {
      setSubmitting(false);
    }
  };

  // ── DIRECT EDIT / DELETE HANDLERS ──

  const handleSaveMemberEdit = async () => {
    if (!editMemberModal?.name?.trim() || !editMemberModal?.role?.trim()) {
      setActionError("Name and Role are mandatory.");
      return;
    }
    setSubmitting(true);
    setActionError("");
    try {
      if (editMemberModal.id) {
        await updateTeamMember(editMemberModal.id, editMemberModal);
      } else {
        await createTeamMember(editMemberModal);
      }
      setEditMemberModal(null);
      await loadData();
    } catch (err) {
      setActionError(err.message || "Failed to save team member");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveLegacyEdit = async () => {
    if (!editLegacyModal?.title?.trim() || !editLegacyModal?.yearRange?.trim()) {
      setActionError("Year Range and Title are mandatory.");
      return;
    }
    setSubmitting(true);
    setActionError("");
    try {
      if (editLegacyModal.id) {
        await updateLegacyMilestone(editLegacyModal.id, editLegacyModal);
      } else {
        await createLegacyMilestone(editLegacyModal);
      }
      setEditLegacyModal(null);
      await loadData();
    } catch (err) {
      setActionError(err.message || "Failed to save legacy milestone");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteItem = async () => {
    if (!deleteConfirm) return;
    setSubmitting(true);
    try {
      if (deleteConfirm.type === "team") {
        await deleteTeamMember(deleteConfirm.id);
      } else {
        await deleteLegacyMilestone(deleteConfirm.id);
      }
      setDeleteConfirm(null);
      await loadData();
    } catch (err) {
      alert("Failed to delete item: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* ── Top Hero Action Banner ── */}
      <div className="relative overflow-hidden rounded-2xl border border-[rgba(94,234,240,0.35)] bg-[rgba(8,15,22,0.7)] p-6 sm:p-8 shadow-[0_12px_40px_rgba(0,0,0,0.4),0_0_30px_rgba(94,234,240,0.06)] backdrop-blur-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#d99a5b]/40 bg-[#d99a5b]/10 text-[#d99a5b] font-mono text-xs font-semibold tracking-wider uppercase mb-3">
              <Flame className="w-4 h-4 text-[#d99a5b] animate-pulse" />
              <span>ANNUAL SUCCESSION · TORCH HANDOVER</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#f1f7fa] tracking-tight">
              Torch Handover: Annual Role & Batch Transition
            </h2>
            <p className="mt-2 text-sm text-[#96a3ad] leading-relaxed">
              Execute the formal handover of ANARC leadership. This wizard archives the outgoing tenure’s group photograph and milestones into the Legacy timeline, and commissions the incoming executive team for the public Team page.
            </p>
          </div>

          <button
            type="button"
            onClick={initiateHandover}
            className="inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl border border-[#5eeaf0] bg-gradient-to-r from-[#5eeaf0] to-[#2da8b3] text-[#050a12] font-mono font-bold text-sm tracking-wider uppercase hover:shadow-[0_0_25px_rgba(94,234,240,0.6)] hover:scale-[1.02] active:scale-95 transition-all cursor-pointer shadow-lg whitespace-nowrap flex-shrink-0"
          >
            <Flame className="w-5 h-5 text-[#050a12]" />
            <span>Initiate Torch Handover</span>
          </button>
        </div>
      </div>

      {/* ── Success Toast ── */}
      {successToast && (
        <div className="p-4 rounded-xl border border-green-500/40 bg-green-500/10 text-green-300 text-sm flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* ── Sub-Navigation: Manage Current Team vs Manage Legacy ── */}
      <div className="flex items-center justify-between border-b border-[rgba(94,234,240,0.15)] pb-3 flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab("roster")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              subTab === "roster"
                ? "bg-[#5eeaf0]/15 text-[#5eeaf0] border border-[#5eeaf0]/30 shadow-[0_0_15px_rgba(94,234,240,0.15)]"
                : "text-[#8a9aa6] hover:text-[#d7f9fa] border border-transparent"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Active Team Roster (Team Page)</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-white/10 text-white/70">
              {teamMembers.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab("legacy")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              subTab === "legacy"
                ? "bg-[#5eeaf0]/15 text-[#5eeaf0] border border-[#5eeaf0]/30 shadow-[0_0_15px_rgba(94,234,240,0.15)]"
                : "text-[#8a9aa6] hover:text-[#d7f9fa] border border-transparent"
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Legacy Timeline (Yearbook)</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-white/10 text-white/70">
              {legacyMilestones.length}
            </span>
          </button>
        </div>

        {/* Add Actions */}
        <div>
          {subTab === "roster" ? (
            <button
              type="button"
              onClick={() =>
                setEditMemberModal({
                  name: "",
                  role: "Club Member",
                  image: "",
                  featured: false,
                  socials: { linkedin: "", github: "", instagram: "" },
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#5eeaf0]/30 bg-[#5eeaf0]/10 text-[#5eeaf0] text-xs font-mono font-semibold hover:bg-[#5eeaf0]/20 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Team Member</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                setEditLegacyModal({
                  yearRange: "",
                  tag: "BATCH",
                  title: "",
                  tagline: "",
                  description: "",
                  photo: "",
                  membersCount: "",
                  achievements: [],
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#5eeaf0]/30 bg-[#5eeaf0]/10 text-[#5eeaf0] text-xs font-mono font-semibold hover:bg-[#5eeaf0]/20 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Legacy Milestone</span>
            </button>
          )}
        </div>
      </div>

      {/* ── SubTab 1: Active Team Roster ── */}
      {subTab === "roster" && (
        <div className="space-y-4">
          <p className="text-xs text-[#8a9aa6]">
            These members are currently displayed on the public{" "}
            <a href="/members" target="_blank" className="text-[#5eeaf0] underline">
              /members
            </a>{" "}
            Team page. You can add, edit, or adjust their roles at any time.
          </p>

          {teamMembers.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-dashed border-white/15 text-[#8a9aa6]">
              No custom team members added yet. The site is displaying default fallback members.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teamMembers.map((member, idx) => (
                <div
                  key={member.id || idx}
                  className="rounded-xl border border-[rgba(138,164,178,0.2)] bg-[rgba(7,12,18,0.5)] p-4 flex items-center justify-between gap-3 hover:border-[#5eeaf0]/40 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={member.image || member.photo || "/team/default.jpg"}
                      alt={member.name}
                      className="w-12 h-12 rounded-lg object-cover border border-[#5eeaf0]/30 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#f1f7fa] truncate">
                        {member.name}
                      </p>
                      <p className="text-xs text-[#5eeaf0] font-mono truncate">
                        {member.role}
                      </p>
                      {member.featured && (
                        <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-[#d99a5b]/20 text-[#d99a5b] border border-[#d99a5b]/30">
                          President / Lead
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditMemberModal(member)}
                      className="p-1.5 rounded-lg border border-white/10 text-[#8a9aa6] hover:text-[#5eeaf0] hover:border-[#5eeaf0]/40 transition-colors"
                      title="Edit Member"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteConfirm({
                          type: "team",
                          id: member.id,
                          name: member.name,
                        })
                      }
                      className="p-1.5 rounded-lg border border-white/10 text-[#8a9aa6] hover:text-red-400 hover:border-red-400/40 transition-colors"
                      title="Delete Member"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── SubTab 2: Legacy Timeline ── */}
      {subTab === "legacy" && (
        <div className="space-y-4">
          <p className="text-xs text-[#8a9aa6]">
            Past graduating tenures recorded on the{" "}
            <a href="/legacy" target="_blank" className="text-[#5eeaf0] underline">
              /legacy
            </a>{" "}
            timeline. Click edit to update any group photograph or historical narrative.
          </p>

          {legacyMilestones.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-dashed border-white/15 text-[#8a9aa6]">
              No custom legacy milestones recorded yet. Default historical milestones are active.
            </div>
          ) : (
            <div className="space-y-3">
              {legacyMilestones.map((milestone) => (
                <div
                  key={milestone.id}
                  className="rounded-xl border border-[rgba(138,164,178,0.2)] bg-[rgba(7,12,18,0.5)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#5eeaf0]/40 transition-all"
                >
                  <div className="flex items-start sm:items-center gap-4 min-w-0">
                    {milestone.photo ? (
                      <img
                        src={milestone.photo}
                        alt={milestone.title}
                        className="w-20 h-14 rounded-lg object-cover border border-white/10 flex-shrink-0"
                      />
                    ) : (
                      <div className="w-20 h-14 rounded-lg border border-dashed border-white/20 bg-white/5 flex items-center justify-center flex-shrink-0 text-xs text-[#55636d]">
                        No Photo
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded font-mono text-xs font-bold bg-[#5eeaf0]/15 text-[#5eeaf0] border border-[#5eeaf0]/30">
                          {milestone.yearRange}
                        </span>
                        <span className="text-xs text-[#d99a5b] font-mono">
                          {milestone.tag}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-[#f1f7fa] truncate">
                        {milestone.title}
                      </h4>
                      <p className="text-xs text-[#8a9aa6] truncate max-w-xl">
                        {milestone.tagline || milestone.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditLegacyModal(milestone)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-xs font-mono text-[#5eeaf0] hover:bg-[#5eeaf0]/10 hover:border-[#5eeaf0]/40 transition-all"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Milestone</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteConfirm({
                          type: "legacy",
                          id: milestone.id,
                          name: `Batch ${milestone.yearRange} (${milestone.title})`,
                        })
                      }
                      className="p-1.5 rounded-lg border border-white/10 text-[#8a9aa6] hover:text-red-400 hover:border-red-400/40 transition-colors"
                      title="Delete Milestone"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TORCH HANDOVER WIZARD MODAL
          Step 0: Warning & Confirmation
          Step 1: Upload Group Picture for Completing Year
          Step 2: Add Upcoming Members for New Team
          Step 3: Review & Final Confirmation
         ───────────────────────────────────────────────────────────── */}
      {wizardStep && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl border border-[#5eeaf0]/40 bg-[#070c12]/95 p-6 sm:p-8 shadow-[0_20px_70px_rgba(0,0,0,0.85),0_0_40px_rgba(94,234,240,0.18)] text-[#e9eef2]">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
              <div>
                <p className="text-[#8fd8dd] font-mono text-xs tracking-wider uppercase">
                  ANARC · SUCCESSION WIZARD
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-[#f1f7fa]">
                  {wizardStep === "warning" && "Warning: Annual Role Transition"}
                  {wizardStep === "photo" && "Step 1: Archive Completing Batch Group Photo"}
                  {wizardStep === "members" && "Step 2: Configure Incoming Executive Team"}
                  {wizardStep === "review" && "Step 3: Review & Final Confirmation"}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setWizardStep(null)}
                className="p-2 rounded-xl border border-white/10 bg-white/5 text-[#8a9aa6] hover:text-[#5eeaf0] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Error Message */}
            {actionError && (
              <div className="mb-4 p-3 rounded-xl border border-red-500/40 bg-red-500/10 text-red-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            {/* ── STEP 0: WARNING MODAL ── */}
            {wizardStep === "warning" && (
              <div className="space-y-6">
                <div className="p-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 text-amber-200">
                  <div className="flex items-start gap-3">
                    <ShieldAlert className="w-7 h-7 text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-base font-bold text-amber-300 uppercase tracking-wide">
                        Important Succession Notice
                      </h4>
                      <p className="text-sm mt-1 leading-relaxed text-amber-100">
                        This event initiates an official role change across ANARC.
                      </p>
                      <ul className="mt-3 space-y-2 text-xs text-amber-200 font-mono">
                        <li className="flex items-start gap-2">
                          <span className="text-amber-400">1.</span>
                          <span>The completing tenure (<strong>{outgoingBatch.yearRange}</strong>) will be archived into the <strong>Legacy Timeline</strong> with its official group photo.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-amber-400">2.</span>
                          <span>The public <strong>Team Page</strong> will transition to the new incoming members you configure.</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-[#b6c4cc] leading-relaxed text-center">
                  Do you still want to proceed with the role change and annual handover?
                </p>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setWizardStep(null)}
                    className="px-5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-sm text-[#8a9aa6] hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActionError("");
                      setWizardStep("photo");
                    }}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl border border-[#5eeaf0] bg-[#5eeaf0]/15 text-[#5eeaf0] font-mono text-sm font-semibold hover:bg-[#5eeaf0]/25 transition-all cursor-pointer"
                  >
                    <span>Yes, Continue Handover</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ── STEP 1: UPLOAD GROUP PICTURE FOR CURRENT YEAR ── */}
            {wizardStep === "photo" && (
              <div className="space-y-6">
                {/* Auto-Calculated Year (User cannot change this as requested) */}
                <div className="p-4 rounded-xl border border-[#5eeaf0]/30 bg-[#5eeaf0]/10 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-mono uppercase text-[#8a9aa6] tracking-wider block">
                      Archiving Completing Tenure (Auto-Calculated)
                    </span>
                    <span className="text-xl font-bold font-mono text-[#5eeaf0]">
                      {outgoingBatch.yearRange}
                    </span>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-mono bg-black/40 border border-[#5eeaf0]/30 text-[#d7f9fa]">
                    Locked · Automatic
                  </span>
                </div>

                {/* Group Photo Upload */}
                <div>
                  <label className="block text-xs uppercase font-mono tracking-wider text-[#8fd8dd] mb-2 font-semibold">
                    Upload Official Group Photograph *
                  </label>

                  <div className="border-2 border-dashed border-[rgba(94,234,240,0.3)] hover:border-[#5eeaf0] rounded-2xl p-6 text-center bg-[rgba(8,15,22,0.4)] transition-all">
                    {outgoingBatch.photo ? (
                      <div className="space-y-3">
                        <img
                          src={outgoingBatch.photo}
                          alt="Group Preview"
                          className="w-full max-h-64 object-cover rounded-xl border border-[#5eeaf0]/40 shadow-lg mx-auto"
                        />
                        <p className="text-xs text-green-400 flex items-center justify-center gap-1.5 font-mono">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Group photo attached</span>
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-2 py-4">
                        <Camera className="w-10 h-10 text-[#5eeaf0]/60 mb-1" />
                        <p className="text-sm font-semibold text-[#f1f7fa]">
                          Select the completing batch's group picture
                        </p>
                        <p className="text-xs text-[#55636d]">
                          PNG, JPG, or WEBP up to 10MB
                        </p>
                      </div>
                    )}

                    <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#5eeaf0]/40 bg-[#5eeaf0]/10 text-[#5eeaf0] text-xs font-mono font-semibold hover:bg-[#5eeaf0]/20 transition-all cursor-pointer">
                        <Camera className="w-3.5 h-3.5" />
                        <span>{uploadingLegacyPhoto ? "Uploading..." : "Browse Photo File"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingLegacyPhoto}
                          onChange={(e) => handleLegacyPhotoUpload(e.target.files?.[0])}
                          className="hidden"
                        />
                      </label>

                      <span className="text-xs text-[#55636d]">or direct image URL:</span>
                      <input
                        type="url"
                        placeholder="https://images.unsplash.com/..."
                        value={outgoingBatch.photo}
                        onChange={(e) =>
                          setOutgoingBatch((prev) => ({ ...prev, photo: e.target.value }))
                        }
                        className="w-full sm:w-64 rounded-xl border border-white/15 bg-black/40 px-3 py-1.5 text-xs text-[#e9eef2] outline-none focus:border-[#5eeaf0]"
                      />
                    </div>
                  </div>
                </div>

                {/* Milestone Details (Prefilled / Editable) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase font-mono tracking-wider text-[#8fd8dd] mb-1.5">
                      Batch Headline / Title
                    </label>
                    <input
                      type="text"
                      value={outgoingBatch.title}
                      onChange={(e) =>
                        setOutgoingBatch((prev) => ({ ...prev, title: e.target.value }))
                      }
                      className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#e9eef2] outline-none focus:border-[#5eeaf0]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase font-mono tracking-wider text-[#8fd8dd] mb-1.5">
                      Photo Caption / Batch Tag
                    </label>
                    <input
                      type="text"
                      value={outgoingBatch.photoCaption}
                      onChange={(e) =>
                        setOutgoingBatch((prev) => ({ ...prev, photoCaption: e.target.value }))
                      }
                      className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-[#e9eef2] outline-none focus:border-[#5eeaf0]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase font-mono tracking-wider text-[#8fd8dd] mb-1.5">
                    Brief Tenure Narrative / Achievements
                  </label>
                  <textarea
                    rows={2}
                    value={outgoingBatch.description}
                    onChange={(e) =>
                      setOutgoingBatch((prev) => ({ ...prev, description: e.target.value }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-xs text-[#e9eef2] outline-none focus:border-[#5eeaf0] resize-none"
                  />
                </div>

                {/* Wizard Navigation */}
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setWizardStep("warning")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/15 text-xs text-[#8a9aa6] hover:text-white"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextFromPhoto}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl border border-[#5eeaf0] bg-[#5eeaf0]/20 text-[#5eeaf0] font-mono text-xs font-semibold hover:bg-[#5eeaf0]/30 transition-all cursor-pointer"
                  >
                    <span>Next: Add Incoming Team</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ── STEP 2: ENTER UPCOMING MEMBERS OF NEW TEAM ── */}
            {wizardStep === "members" && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-bold text-[#f1f7fa] flex items-center justify-between">
                    <span>Incoming Team Roster ({incomingMembers.length})</span>
                    <button
                      type="button"
                      onClick={addIncomingMemberField}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#5eeaf0]/30 bg-[#5eeaf0]/10 text-[#5eeaf0] text-xs font-mono font-semibold hover:bg-[#5eeaf0]/20 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Another Member</span>
                    </button>
                  </h4>
                  <p className="text-xs text-[#8a9aa6] mt-1">
                    Name and Role are mandatory. Photos and social links (Instagram, LinkedIn, GitHub) are optional.
                  </p>
                </div>

                {/* Dynamic Member Cards */}
                <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
                  {incomingMembers.map((member, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-[rgba(94,234,240,0.25)] bg-[rgba(8,15,22,0.6)] p-4 sm:p-5 relative space-y-3"
                    >
                      {/* Top Header of Card */}
                      <div className="flex items-center justify-between pb-2 border-b border-white/5">
                        <span className="text-xs font-mono font-bold text-[#5eeaf0] uppercase">
                          Member #{idx + 1} {idx === 0 && "(President / Lead)"}
                        </span>
                        {incomingMembers.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeIncomingMemberField(idx)}
                            className="text-xs text-red-400 hover:text-red-300 font-mono flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>

                      {/* Name & Role (Mandatory) */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] uppercase font-mono tracking-wider text-[#8fd8dd] mb-1">
                            Full Name * (Mandatory)
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. John Doe"
                            value={member.name}
                            onChange={(e) =>
                              updateIncomingMemberField(idx, "name", e.target.value)
                            }
                            className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-[#e9eef2] outline-none focus:border-[#5eeaf0]"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] uppercase font-mono tracking-wider text-[#8fd8dd] mb-1">
                            Role * (Mandatory)
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Technical Lead, Embedded Lead"
                            value={member.role}
                            onChange={(e) =>
                              updateIncomingMemberField(idx, "role", e.target.value)
                            }
                            className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-[#e9eef2] outline-none focus:border-[#5eeaf0]"
                          />
                        </div>
                      </div>

                      {/* Photo Upload / URL (Optional) */}
                      <div>
                        <label className="block text-[11px] uppercase font-mono tracking-wider text-[#8a9aa6] mb-1">
                          Photo (Optional)
                        </label>
                        <div className="flex items-center gap-3">
                          {member.image && (
                            <img
                              src={member.image}
                              alt="preview"
                              className="w-10 h-10 rounded-lg object-cover border border-[#5eeaf0]/40 flex-shrink-0"
                            />
                          )}
                          <label className="px-3 py-1.5 rounded-lg border border-white/15 bg-white/5 text-[11px] font-mono text-[#d7f9fa] hover:bg-white/10 cursor-pointer flex-shrink-0">
                            <span>{uploadingMemberPhoto[idx] ? "Uploading..." : "Upload File"}</span>
                            <input
                              type="file"
                              accept="image/*"
                              disabled={uploadingMemberPhoto[idx]}
                              onChange={(e) =>
                                handleIncomingMemberPhotoUpload(idx, e.target.files?.[0])
                              }
                              className="hidden"
                            />
                          </label>
                          <input
                            type="url"
                            placeholder="or paste image URL..."
                            value={member.image}
                            onChange={(e) =>
                              updateIncomingMemberField(idx, "image", e.target.value)
                            }
                            className="flex-1 rounded-xl border border-white/15 bg-black/40 px-3 py-1.5 text-xs text-[#e9eef2] outline-none focus:border-[#5eeaf0]"
                          />
                        </div>
                      </div>

                      {/* Social Links (Optional) */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-white/5">
                        <input
                          type="text"
                          placeholder="Instagram (e.g. @username)"
                          value={member.instagram}
                          onChange={(e) =>
                            updateIncomingMemberField(idx, "instagram", e.target.value)
                          }
                          className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-[11px] text-[#e9eef2] outline-none focus:border-[#5eeaf0]"
                        />
                        <input
                          type="text"
                          placeholder="LinkedIn URL"
                          value={member.linkedin}
                          onChange={(e) =>
                            updateIncomingMemberField(idx, "linkedin", e.target.value)
                          }
                          className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-[11px] text-[#e9eef2] outline-none focus:border-[#5eeaf0]"
                        />
                        <input
                          type="text"
                          placeholder="GitHub URL"
                          value={member.github}
                          onChange={(e) =>
                            updateIncomingMemberField(idx, "github", e.target.value)
                          }
                          className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-[11px] text-[#e9eef2] outline-none focus:border-[#5eeaf0]"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Wizard Navigation */}
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setWizardStep("photo")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/15 text-xs text-[#8a9aa6] hover:text-white"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextFromMembers}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl border border-[#5eeaf0] bg-[#5eeaf0]/20 text-[#5eeaf0] font-mono text-xs font-semibold hover:bg-[#5eeaf0]/30 transition-all cursor-pointer"
                  >
                    <span>Review & Confirm Handover</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ── STEP 3: REVIEW & FINAL CONFIRMATION ── */}
            {wizardStep === "review" && (
              <div className="space-y-6">
                <div className="p-4 rounded-xl border border-[#5eeaf0]/30 bg-[#5eeaf0]/5 space-y-4">
                  {/* Summary of Legacy Archival */}
                  <div>
                    <h5 className="text-xs font-mono uppercase text-[#d99a5b] font-bold tracking-wider mb-2">
                      1. Legacy Archival (Completing Batch):
                    </h5>
                    <div className="flex items-center gap-4 bg-black/40 p-3 rounded-xl border border-white/10">
                      <img
                        src={outgoingBatch.photo}
                        alt="Outgoing Batch"
                        className="w-20 h-14 rounded-lg object-cover border border-[#5eeaf0]/40 flex-shrink-0"
                      />
                      <div>
                        <p className="text-sm font-bold text-[#f1f7fa]">
                          {outgoingBatch.yearRange} · {outgoingBatch.title}
                        </p>
                        <p className="text-xs text-[#8a9aa6] line-clamp-1">
                          {outgoingBatch.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Summary of Incoming Team */}
                  <div>
                    <h5 className="text-xs font-mono uppercase text-[#5eeaf0] font-bold tracking-wider mb-2">
                      2. New Executive Team ({incomingMembers.length} Members for /members page):
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                      {incomingMembers.map((m, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2.5 p-2 rounded-lg bg-black/40 border border-white/5"
                        >
                          <img
                            src={m.image || "/team/default.jpg"}
                            alt={m.name}
                            className="w-8 h-8 rounded-full object-cover border border-[#5eeaf0]/30"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate">{m.name}</p>
                            <p className="text-[10px] text-[#5eeaf0] font-mono truncate">{m.role}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#8a9aa6] text-center">
                  Once you confirm, the transition will be permanently recorded in Firestore.
                  The Legacy timeline will immediately show the archived batch, and the public Team page will display the incoming roster.
                </p>

                {/* Final Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setWizardStep("members")}
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/15 text-xs text-[#8a9aa6] hover:text-white"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCommitHandover}
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#5eeaf0] bg-gradient-to-r from-[#5eeaf0] to-[#2da8b3] text-[#050a12] font-mono font-bold text-sm tracking-wide uppercase hover:shadow-[0_0_25px_rgba(94,234,240,0.6)] disabled:opacity-50 transition-all cursor-pointer"
                  >
                    <Flame className="w-4 h-4 text-[#050a12]" />
                    <span>{submitting ? "Committing Handover..." : "Confirm & Commit Torch Handover"}</span>
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          DIRECT EDIT MODAL: TEAM MEMBER
         ───────────────────────────────────────────────────────────── */}
      {editMemberModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg rounded-3xl border border-[#5eeaf0]/40 bg-[#070c12]/95 p-6 shadow-2xl text-[#e9eef2] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-lg font-bold text-white">
                {editMemberModal.id ? "Edit Team Member" : "Add Team Member"}
              </h3>
              <button
                type="button"
                onClick={() => setEditMemberModal(null)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {actionError && <p className="text-xs text-red-400">{actionError}</p>}

            <div>
              <label className="block text-xs uppercase font-mono text-[#8fd8dd] mb-1">
                Name *
              </label>
              <input
                type="text"
                value={editMemberModal.name || ""}
                onChange={(e) =>
                  setEditMemberModal((prev) => ({ ...prev, name: e.target.value }))
                }
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#5eeaf0]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase font-mono text-[#8fd8dd] mb-1">
                Role *
              </label>
              <input
                type="text"
                placeholder="e.g. Technical Lead, Core Member"
                value={editMemberModal.role || ""}
                onChange={(e) =>
                  setEditMemberModal((prev) => ({ ...prev, role: e.target.value }))
                }
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#5eeaf0]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase font-mono text-[#8fd8dd] mb-1">
                Photo URL
              </label>
              <div className="flex items-center gap-3">
                {editMemberModal.image && (
                  <img
                    src={editMemberModal.image}
                    alt="preview"
                    className="w-10 h-10 rounded-lg object-cover border border-[#5eeaf0]/30"
                  />
                )}
                <input
                  type="url"
                  placeholder="https://..."
                  value={editMemberModal.image || ""}
                  onChange={(e) =>
                    setEditMemberModal((prev) => ({ ...prev, image: e.target.value }))
                  }
                  className="flex-1 rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[#5eeaf0]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Instagram"
                value={editMemberModal.socials?.instagram || editMemberModal.instagram || ""}
                onChange={(e) =>
                  setEditMemberModal((prev) => ({
                    ...prev,
                    socials: { ...(prev.socials || {}), instagram: e.target.value },
                    instagram: e.target.value,
                  }))
                }
                className="rounded-lg border border-white/10 bg-black/30 p-2 text-xs text-white outline-none focus:border-[#5eeaf0]"
              />
              <input
                type="text"
                placeholder="LinkedIn"
                value={editMemberModal.socials?.linkedin || editMemberModal.linkedin || ""}
                onChange={(e) =>
                  setEditMemberModal((prev) => ({
                    ...prev,
                    socials: { ...(prev.socials || {}), linkedin: e.target.value },
                    linkedin: e.target.value,
                  }))
                }
                className="rounded-lg border border-white/10 bg-black/30 p-2 text-xs text-white outline-none focus:border-[#5eeaf0]"
              />
              <input
                type="text"
                placeholder="GitHub"
                value={editMemberModal.socials?.github || editMemberModal.github || ""}
                onChange={(e) =>
                  setEditMemberModal((prev) => ({
                    ...prev,
                    socials: { ...(prev.socials || {}), github: e.target.value },
                    github: e.target.value,
                  }))
                }
                className="rounded-lg border border-white/10 bg-black/30 p-2 text-xs text-white outline-none focus:border-[#5eeaf0]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setEditMemberModal(null)}
                className="px-4 py-2 rounded-xl border border-white/15 text-xs text-[#8a9aa6]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveMemberEdit}
                disabled={submitting}
                className="px-5 py-2 rounded-xl border border-[#5eeaf0] bg-[#5eeaf0]/20 text-[#5eeaf0] font-mono text-xs font-semibold hover:bg-[#5eeaf0]/30"
              >
                {submitting ? "Saving..." : "Save Member"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          DIRECT EDIT MODAL: LEGACY MILESTONE
         ───────────────────────────────────────────────────────────── */}
      {editLegacyModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg rounded-3xl border border-[#5eeaf0]/40 bg-[#070c12]/95 p-6 shadow-2xl text-[#e9eef2] space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-lg font-bold text-white">
                {editLegacyModal.id ? "Edit Legacy Milestone" : "Add Legacy Milestone"}
              </h3>
              <button
                type="button"
                onClick={() => setEditLegacyModal(null)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {actionError && <p className="text-xs text-red-400">{actionError}</p>}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs uppercase font-mono text-[#8fd8dd] mb-1">
                  Year Range *
                </label>
                <input
                  type="text"
                  placeholder="e.g. 2024 - 25"
                  value={editLegacyModal.yearRange || ""}
                  onChange={(e) =>
                    setEditLegacyModal((prev) => ({ ...prev, yearRange: e.target.value }))
                  }
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[#5eeaf0]"
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-mono text-[#8fd8dd] mb-1">
                  Badge Tag
                </label>
                <input
                  type="text"
                  placeholder="e.g. CLASS OF 2024-25"
                  value={editLegacyModal.tag || ""}
                  onChange={(e) =>
                    setEditLegacyModal((prev) => ({ ...prev, tag: e.target.value }))
                  }
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[#5eeaf0]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase font-mono text-[#8fd8dd] mb-1">
                Headline / Title *
              </label>
              <input
                type="text"
                placeholder="e.g. National Triumphs & Rover Milestones"
                value={editLegacyModal.title || ""}
                onChange={(e) =>
                  setEditLegacyModal((prev) => ({ ...prev, title: e.target.value }))
                }
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[#5eeaf0]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase font-mono text-[#8fd8dd] mb-1">
                Group Photo URL
              </label>
              <input
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={editLegacyModal.photo || ""}
                onChange={(e) =>
                  setEditLegacyModal((prev) => ({ ...prev, photo: e.target.value }))
                }
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[#5eeaf0]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase font-mono text-[#8fd8dd] mb-1">
                Narrative / Description
              </label>
              <textarea
                rows={3}
                value={editLegacyModal.description || ""}
                onChange={(e) =>
                  setEditLegacyModal((prev) => ({ ...prev, description: e.target.value }))
                }
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[#5eeaf0] resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setEditLegacyModal(null)}
                className="px-4 py-2 rounded-xl border border-white/15 text-xs text-[#8a9aa6]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveLegacyEdit}
                disabled={submitting}
                className="px-5 py-2 rounded-xl border border-[#5eeaf0] bg-[#5eeaf0]/20 text-[#5eeaf0] font-mono text-xs font-semibold hover:bg-[#5eeaf0]/30"
              >
                {submitting ? "Saving..." : "Save Milestone"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          DELETE CONFIRMATION MODAL
         ───────────────────────────────────────────────────────────── */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md rounded-2xl border border-red-500/40 bg-[#070c12]/95 p-6 shadow-2xl text-[#e9eef2] space-y-4">
            <h4 className="text-base font-bold text-red-400">
              Confirm Delete
            </h4>
            <p className="text-xs text-[#b6c4cc] leading-relaxed">
              Are you sure you want to delete <strong>{deleteConfirm.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 rounded-xl border border-white/15 text-xs text-[#8a9aa6]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteItem}
                disabled={submitting}
                className="px-5 py-2 rounded-xl border border-red-500/50 bg-red-500/20 text-red-400 font-mono text-xs font-semibold hover:bg-red-500/30"
              >
                {submitting ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

