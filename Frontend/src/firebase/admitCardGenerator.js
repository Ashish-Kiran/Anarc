import { jsPDF } from "jspdf";

/**
 * Generates and downloads the official ANARC Recruitment Exam Admit Card PDF client-side.
 * @param {Object} params
 * @param {string} params.admitCardId
 * @param {string} params.name
 * @param {string} params.rollNumber
 * @param {string} params.branch
 * @param {string|Date} params.examDate
 * @param {string} params.venue
 */
export function generateAdmitCardPDF({
  admitCardId,
  name,
  rollNumber,
  branch,
  examDate,
  venue,
}) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const formattedDate = examDate
    ? new Date(examDate).toLocaleString("en-IN", {
        dateStyle: "full",
        timeStyle: "short",
      })
    : "To be announced";

  // Page dimensions
  const pageWidth = doc.internal.pageSize.getWidth();

  // ── Header Box ──
  doc.setFillColor(15, 23, 42); // #080808 Dark slate
  doc.rect(0, 0, pageWidth, 28, "F");

  // Header Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(212, 175, 55); // Neon cyan
  doc.text("ANARC", 20, 14);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(203, 213, 225); // Slate 300
  doc.text("NIT Agartala Robotics Club · Official Recruitment Portal", 20, 21);

  // ── Title ──
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text("EXAM ADMIT CARD", pageWidth / 2, 45, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139); // Slate 500
  doc.text(
    `Admit Card ID: ${admitCardId || "AC-" + Math.floor(100000 + Math.random() * 900000)}`,
    pageWidth / 2,
    52,
    { align: "center" }
  );

  // Decorative cyan accent line
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.8);
  doc.line(20, 58, pageWidth - 20, 58);

  // ── Details Box ──
  const boxX = 20;
  const boxY = 66;
  const boxWidth = pageWidth - 40;
  const boxHeight = 90;

  doc.setDrawColor(203, 213, 225); // Slate 300
  doc.setLineWidth(0.3);
  doc.roundedRect(boxX, boxY, boxWidth, boxHeight, 3, 3, "S");

  const fields = [
    ["Candidate Name", name || "—"],
    ["Roll Number", rollNumber || "—"],
    ["Branch", branch || "—"],
    ["Exam Date & Time", formattedDate],
    ["Venue", venue || "To be announced"],
  ];

  let currentY = boxY + 14;
  fields.forEach(([label, value]) => {
    // Label
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(label, boxX + 10, currentY);

    // Value
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(value, boxX + 65, currentY);

    // Divider line between rows
    doc.setDrawColor(241, 245, 249);
    doc.setLineWidth(0.2);
    doc.line(boxX + 5, currentY + 4, boxX + boxWidth - 5, currentY + 4);

    currentY += 15;
  });

  // ── Instructions ──
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text("Instructions for Candidates:", boxX, boxY + boxHeight + 16);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  const instructions = [
    "1. Carry this printed Admit Card along with your valid Institute ID card to the examination venue.",
    "2. Report to the venue at least 15 minutes before the scheduled exam commencement time.",
    "3. Electronic gadgets and smart devices are strictly prohibited inside the examination hall unless specified.",
    "4. For any scheduling conflicts or inquiries, reach out to the club leads via the ANARC portal contact section.",
  ];

  let instY = boxY + boxHeight + 23;
  instructions.forEach((line) => {
    doc.text(line, boxX, instY);
    instY += 6;
  });

  // ── Signatures & Footer ──
  const sigY = 230;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(boxX + 10, sigY, boxX + 60, sigY);
  doc.line(pageWidth - 70, sigY, pageWidth - 20, sigY);

  doc.setFontSize(8);
  doc.text("Candidate Signature", boxX + 18, sigY + 5);
  doc.text("Authorized Signatory", pageWidth - 65, sigY + 5);

  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    "ANARC · Asimov NIT Agartala Robotics Club · All rights reserved",
    pageWidth / 2,
    280,
    { align: "center" }
  );

  // Trigger browser download
  const safeFileName = `ANARC_AdmitCard_${rollNumber || "applicant"}.pdf`;
  doc.save(safeFileName);
}

