import type { Preset, PresetId, ReportMeta } from "./types";

const yearSpan = (m: ReportMeta) => m.academicYear || "20XX-20XX";

export const PRESETS: Record<PresetId, Preset> = {
  gtu: {
    id: "gtu",
    name: "GTU (Gujarat Technological University)",
    shortName: "GTU",
    description:
      "A4, 1.5 inch left margin, Times New Roman 12, 1.5 spacing, numbered chapters, bottom centre page numbers.",
    pageSize: "A4",
    margin: { top: 1, right: 1, bottom: 1, left: 1.5 },
    fontFamily: "Times New Roman",
    fontSize: 12,
    lineSpacing: 1.5,
    heading: {
      fontFamily: "Times New Roman",
      fontSize: 16,
      bold: true,
      uppercase: true,
      align: "center",
      subheadingBefore: 6,
    },
    coverLayout: "centered",
    certTitle: "CERTIFICATE",
    certBody: (m) =>
      `This is to certify that the project report entitled "${m.title}" submitted by ${m.studentName} (Roll No. ${m.rollNumber}) of ${m.branch}, Semester ${m.semester}, has been carried out under my supervision in partial fulfilment of the requirements for the degree course of ${m.branch} at ${m.collegeName} during the academic year ${yearSpan(m)}.`,
    declTitle: "DECLARATION",
    declBody: (m) =>
      `I, ${m.studentName}, student of ${m.branch}, Semester ${m.semester}, Roll No. ${m.rollNumber}, at ${m.collegeName}, hereby declare that the project report entitled "${m.title}" is my own work. It has not been copied from any other student or from any website, and it has not been submitted for any other degree or examination.`,
    pageNumberPosition: "bottom-center",
    headerText: "title",
  },
  mumbai: {
    id: "mumbai",
    name: "Mumbai University",
    shortName: "Mumbai",
    description:
      "A4, 1.5 inch left margin and 1 inch others, Times New Roman 12, left aligned headings, page numbers bottom right.",
    pageSize: "A4",
    margin: { top: 1, right: 1, bottom: 1, left: 1.5 },
    fontFamily: "Times New Roman",
    fontSize: 12,
    lineSpacing: 1.5,
    heading: {
      fontFamily: "Times New Roman",
      fontSize: 15,
      bold: true,
      uppercase: true,
      align: "left",
      subheadingBefore: 6,
    },
    coverLayout: "framed",
    certTitle: "CERTIFICATE",
    certBody: (m) =>
      `This is to certify that the project entitled "${m.title}" is a bonafide record of the work done by ${m.studentName}, Roll No. ${m.rollNumber}, of ${m.branch}, Semester ${m.semester}, at ${m.collegeName}, in partial fulfilment of the requirements of the University of Mumbai for the academic year ${yearSpan(m)}.`,
    declTitle: "DECLARATION",
    declBody: (m) =>
      `I, ${m.studentName}, Roll No. ${m.rollNumber}, of ${m.branch}, Semester ${m.semester}, hereby declare that the project report entitled "${m.title}" is the result of my own work. All the sources used are listed in the references. This report has not been submitted anywhere else for any degree.`,
    pageNumberPosition: "bottom-right",
    headerText: "college",
  },
  pune: {
    id: "pune",
    name: "Savitribai Phule Pune University",
    shortName: "Pune",
    description:
      "A4, 1.25 inch left margin, Times New Roman 12, 1.5 spacing, left headings, page numbers bottom centre.",
    pageSize: "A4",
    margin: { top: 1, right: 1, bottom: 1, left: 1.25 },
    fontFamily: "Times New Roman",
    fontSize: 12,
    lineSpacing: 1.5,
    heading: {
      fontFamily: "Times New Roman",
      fontSize: 16,
      bold: true,
      uppercase: true,
      align: "left",
      subheadingBefore: 8,
    },
    coverLayout: "centered",
    certTitle: "CERTIFICATE",
    certBody: (m) =>
      `This is to certify that the project report entitled "${m.title}" has been completed by ${m.studentName} (Roll No. ${m.rollNumber}) of ${m.branch}, Semester ${m.semester}, under my guidance, in partial fulfilment of the requirements of Savitribai Phule Pune University for the academic year ${yearSpan(m)} at ${m.collegeName}.`,
    declTitle: "DECLARATION",
    declBody: (m) =>
      `I, ${m.studentName}, Roll No. ${m.rollNumber}, of ${m.branch} at ${m.collegeName}, declare that the report entitled "${m.title}" is based on my own study and work. The work of other authors that I have used is credited in the references section.`,
    pageNumberPosition: "bottom-center",
    headerText: "title",
  },
  vtu: {
    id: "vtu",
    name: "VTU (Visvesvaraya Technological University)",
    shortName: "VTU",
    description:
      "A4, 1.5 inch left margin, Times New Roman 12, 1.5 spacing, page numbers top right, college name in header.",
    pageSize: "A4",
    margin: { top: 1, right: 1, bottom: 1, left: 1.5 },
    fontFamily: "Times New Roman",
    fontSize: 12,
    lineSpacing: 1.5,
    heading: {
      fontFamily: "Times New Roman",
      fontSize: 14,
      bold: true,
      uppercase: true,
      align: "center",
      subheadingBefore: 6,
    },
    coverLayout: "rule",
    certTitle: "CERTIFICATE",
    certBody: (m) =>
      `This is to certify that the project work entitled "${m.title}" is a bonafide record of the work carried out by ${m.studentName}, Roll No. ${m.rollNumber}, of ${m.branch}, Semester ${m.semester}, at ${m.collegeName}, under my guidance and in partial fulfilment of the requirements of Visvesvaraya Technological University for the academic year ${yearSpan(m)}.`,
    declTitle: "DECLARATION",
    declBody: (m) =>
      `I, ${m.studentName}, Roll No. ${m.rollNumber}, declare that the project report "${m.title}" submitted to Visvesvaraya Technological University is a record of my own work, done under the guidance of ${m.guideName}. All the help that I received is acknowledged.`,
    pageNumberPosition: "top-right",
    headerText: "college",
  },
  standard: {
    id: "standard",
    name: "Standard (any college)",
    shortName: "Standard",
    description:
      "A4, 1 inch margins, Times New Roman 12, 1.5 spacing. A safe default when your college has no fixed format.",
    pageSize: "A4",
    margin: { top: 1, right: 1, bottom: 1, left: 1 },
    fontFamily: "Times New Roman",
    fontSize: 12,
    lineSpacing: 1.5,
    heading: {
      fontFamily: "Times New Roman",
      fontSize: 16,
      bold: true,
      uppercase: true,
      align: "left",
      subheadingBefore: 6,
    },
    coverLayout: "centered",
    certTitle: "CERTIFICATE",
    certBody: (m) =>
      `This is to certify that the project report entitled "${m.title}" submitted by ${m.studentName}, Roll No. ${m.rollNumber} of ${m.branch}, Semester ${m.semester}, ${m.collegeName}, is a record of the work done under my guidance during the academic year ${yearSpan(m)}.`,
    declTitle: "DECLARATION",
    declBody: (m) =>
      `I, ${m.studentName}, Roll No. ${m.rollNumber}, hereby declare that the report entitled "${m.title}" is my own work and has not been submitted for any other degree. Sources used are listed in the references.`,
    pageNumberPosition: "bottom-center",
    headerText: "title",
  },
};

export const PRESET_LIST: Preset[] = [
  PRESETS.gtu,
  PRESETS.mumbai,
  PRESETS.pune,
  PRESETS.vtu,
  PRESETS.standard,
];

export function getPreset(id: PresetId): Preset {
  return PRESETS[id] ?? PRESETS.standard;
}

/** A4 in pixels at 96 dpi. */
export const A4 = { widthIn: 8.27, heightIn: 11.69, widthPx: 794, heightPx: 1123 };
