import { jsPDF } from "jspdf";
import type { HistoryEntry } from "@/lib/types";
import { actionConsequence, actionTitle } from "@/lib/presenter/summary";
import { verdictCopy } from "@/lib/presenter/verdict";

export function downloadReportPdf(entry: HistoryEntry, language: "en" | "fa") {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 48;
  let y = margin;
  const width = doc.internal.pageSize.getWidth() - margin * 2;
  const copy = verdictCopy(entry.presentation, language);
  const actionKind =
    entry.kind === "transaction"
      ? (typeof entry.envelope.result.action?.kind === "string"
          ? entry.envelope.result.action.kind
          : undefined)
      : typeof entry.envelope.result.signature?.kind === "string"
        ? entry.envelope.result.signature.kind
        : undefined;

  const write = (text: string, options?: { bold?: boolean; size?: number }) => {
    doc.setFont("helvetica", options?.bold ? "bold" : "normal");
    doc.setFontSize(options?.size ?? 11);
    const lines = doc.splitTextToSize(text, width) as string[];
    for (const line of lines) {
      if (y > doc.internal.pageSize.getHeight() - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += (options?.size ?? 11) + 6;
    }
  };

  write("RYPTON Analysis Report", { bold: true, size: 18 });
  y += 8;
  write(copy.label, { bold: true, size: 14 });
  write(copy.headline);
  write(copy.guidance);
  y += 8;
  write(`Summary: ${entry.summary}`, { bold: true });
  write(`Request ID: ${entry.requestId}`);
  write(`Analyzed at: ${entry.envelope.result.analyzedAt}`);
  write(`Kind: ${entry.kind}`);
  y += 8;
  write(actionTitle(actionKind, language), { bold: true, size: 13 });
  write(actionConsequence(actionKind, language));
  y += 8;
  write("Findings", { bold: true, size: 13 });
  if (entry.envelope.result.findings.length === 0) {
    write("No reportable findings were produced.");
  } else {
    for (const finding of entry.envelope.result.findings) {
      write(`${finding.severity.toUpperCase()} — ${finding.title}`, { bold: true });
      write(finding.description);
      if (finding.remediation) write(`Recommendation: ${finding.remediation}`);
      y += 4;
    }
  }
  y += 8;
  write("Limitations", { bold: true, size: 13 });
  if (entry.envelope.result.limitations.length === 0) {
    write("None reported.");
  } else {
    for (const item of entry.envelope.result.limitations) write(`• ${item}`);
  }
  y += 12;
  write(
    language === "fa"
      ? "این گزارش روی دستگاه شما ساخته شده است. تضمین امنیت نیست و به‌معنای اجرای تراکنش نیست."
      : "This report was generated on your device. It is not a safety guarantee and does not mean a transaction was executed.",
  );

  doc.save(`rypton-report-${entry.requestId}.pdf`);
}
