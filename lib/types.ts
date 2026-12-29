export type PresetId = "gtu" | "mumbai" | "pune" | "vtu" | "standard";

export type SectionType =
  | "cover"
  | "certificate"
  | "declaration"
  | "acknowledgement"
  | "abstract"
  | "index"
  | "chapter"
  | "references"
  | "appendix";

export type ReportMeta = {
  title: string;
  studentName: string;
  rollNumber: string;
  branch: string;
  semester: string;
  collegeName: string;
  guideName: string;
  academicYear: string;
  teamMembers: string;
};

export type ReportSection = {
  id: string;
  type: SectionType;
  title: string;
  /** Rich text HTML. Used by acknowledgement, abstract, chapter and appendix. */
  html: string;
};

export type ReferenceStyle = "ieee" | "apa";

export type ReferenceEntry = {
  id: string;
  authors: string;
  title: string;
  year: string;
  publisher: string;
  link: string;
  style: ReferenceStyle;
};

export type Preset = {
  id: PresetId;
  name: string;
  shortName: string;
  description: string;
  pageSize: "A4";
  /** Margins in inches. */
  margin: { top: number; right: number; bottom: number; left: number };
  fontFamily: string;
  fontSize: number; // pt, body
  lineSpacing: number;
  heading: {
    fontFamily: string;
    fontSize: number; // chapter title pt
    bold: boolean;
    uppercase: boolean;
    align: "left" | "center";
    subheadingBefore: number; // pt space before
  };
  coverLayout: "centered" | "framed" | "rule";
  certTitle: string;
  certBody: (meta: ReportMeta) => string;
  declTitle: string;
  declBody: (meta: ReportMeta) => string;
  pageNumberPosition: "bottom-center" | "bottom-right" | "top-right";
  headerText: "title" | "college" | "none";
};

export type Report = {
  version: 1;
  meta: ReportMeta;
  preset: PresetId;
  sections: ReportSection[];
  references: ReferenceEntry[];
  referenceStyle: ReferenceStyle;
  declarationDate: string;
  place: string;
};
