import type { Report, ReportMeta, ReportSection, SectionType } from "./types";

export const emptyMeta: ReportMeta = {
  title: "",
  studentName: "",
  rollNumber: "",
  branch: "",
  semester: "",
  collegeName: "",
  guideName: "",
  academicYear: "",
  teamMembers: "",
};

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function todayISO(): string {
  const d = new Date();
  const month = d.toLocaleString("en-IN", { month: "long" });
  return `${d.getDate()} ${month} ${d.getFullYear()}`;
}

export const SECTION_LABELS: Record<SectionType, string> = {
  cover: "Cover Page",
  certificate: "Certificate",
  declaration: "Declaration",
  acknowledgement: "Acknowledgement",
  abstract: "Abstract",
  index: "Index (auto)",
  chapter: "Chapter",
  references: "References",
  appendix: "Appendix",
};

export const AUTO_SECTIONS: SectionType[] = ["cover", "certificate", "declaration", "index"];

export function defaultSections(): ReportSection[] {
  return [
    { id: "cover", type: "cover", title: "Cover Page", html: "" },
    { id: "certificate", type: "certificate", title: "Certificate", html: "" },
    { id: "declaration", type: "declaration", title: "Declaration", html: "" },
    {
      id: "acknowledgement",
      type: "acknowledgement",
      title: "Acknowledgement",
      html:
        "<p>I take this opportunity to express my sincere gratitude to my project guide, <strong>[guide name]</strong>, for the guidance, advice and constant support during this project work.</p>" +
        "<p>I am also thankful to the Head of the Department and all the faculty members of the department for their help and encouragement. I thank my friends and family for their support during this work.</p>",
    },
    {
      id: "abstract",
      type: "abstract",
      title: "Abstract",
      html:
        "<p>Write a short summary of your project here. Say the problem, the method you used, the main result and one line of conclusion. Keep it to about 150 to 250 words. Do not copy text from a website.</p>",
    },
    { id: "index", type: "index", title: "Index", html: "" },
    {
      id: "ch1",
      type: "chapter",
      title: "Introduction",
      html:
        "<h2>1.1 Overview</h2>" +
        "<p>Introduce your project in this chapter. Explain the general area of work and why this topic is important. Write in your own words.</p>" +
        "<h2>1.2 Problem Statement</h2>" +
        "<p>State the exact problem that your project solves. Keep it clear and short.</p>" +
        "<h2>1.3 Objectives</h2>" +
        "<ul><li>First objective of the project.</li><li>Second objective of the project.</li><li>Third objective of the project.</li></ul>" +
        "<h2>1.4 Scope of the Project</h2>" +
        "<p>Describe what your project covers and what it does not cover.</p>",
    },
    {
      id: "ch2",
      type: "chapter",
      title: "Literature Survey",
      html:
        "<h2>2.1 Introduction</h2>" +
        "<p>Explain how you selected the papers, books and reports for this survey.</p>" +
        "<h2>2.2 Review of Existing Work</h2>" +
        "<p>For each source, say what the authors did, what method they used and what limitation you found. You can add a table below to compare the work.</p>" +
        '<div class="rf-table" data-table-id="sample-compare" contenteditable="false"><table><tbody><tr><th>Author and Year</th><th>Method</th><th>Limitation</th></tr><tr><td>Example, 2024</td><td>Method used</td><td>Limitation found</td></tr></tbody></table><p class="rf-caption" data-kind="table" data-text="Comparison of related work">Comparison of related work</p></div>' +
        "<h2>2.3 Research Gap</h2>" +
        "<p>Say clearly what is missing in the existing work and how your project fills that gap.</p>",
    },
    {
      id: "ch3",
      type: "chapter",
      title: "Methodology",
      html:
        "<h2>3.1 Proposed Method</h2>" +
        "<p>Explain your approach step by step. A reader must be able to follow your method from this chapter.</p>" +
        "<h2>3.2 System Architecture</h2>" +
        "<p>Add your architecture diagram here with a caption below it.</p>" +
        "<h2>3.3 Tools and Technologies Used</h2>" +
        "<ul><li>Programming language:</li><li>Framework or library:</li><li>Database or storage:</li><li>Hardware used:</li></ul>" +
        "<h2>3.4 Algorithm or Working</h2>" +
        "<p>Describe the algorithm or the working of your system.</p>",
    },
    {
      id: "ch4",
      type: "chapter",
      title: "Implementation",
      html:
        "<h2>4.1 Module Description</h2>" +
        "<p>Describe each module of your project and what it does.</p>" +
        "<h2>4.2 Implementation Details</h2>" +
        "<p>Explain how you built each module. Add short code blocks only where they help the reader.</p>" +
        "<h2>4.3 Results</h2>" +
        "<p>Show the output of each module with a figure and a caption. Use the chart maker to add a chart.</p>",
    },
    {
      id: "ch5",
      type: "chapter",
      title: "Results and Discussion",
      html:
        "<h2>5.1 Test Cases</h2>" +
        "<p>Describe how you tested the project. Add a table of test cases if you have one.</p>" +
        "<h2>5.2 Results</h2>" +
        "<p>Present the results with figures, tables and charts. Number every figure and table.</p>" +
        "<h2>5.3 Discussion</h2>" +
        "<p>Explain what the results mean and why they are useful for your problem statement.</p>",
    },
    {
      id: "ch6",
      type: "chapter",
      title: "Conclusion and Future Scope",
      html:
        "<h2>6.1 Conclusion</h2>" +
        "<p>Summarise what your project achieved against each objective from Chapter 1.</p>" +
        "<h2>6.2 Future Scope</h2>" +
        "<ul><li>First improvement possible in future.</li><li>Second improvement possible in future.</li></ul>",
    },
    { id: "references", type: "references", title: "References", html: "" },
    {
      id: "appendix",
      type: "appendix",
      title: "Appendix",
      html:
        "<p>Put extra material here, such as long code listings, extra tables, question papers or user manuals.</p>" +
        "<h2>Appendix A: Source Code</h2>" +
        "<p>Add your code listing here.</p>",
    },
  ];
}

export function emptyReport(): Report {
  return {
    version: 1,
    meta: { ...emptyMeta },
    preset: "gtu",
    sections: defaultSections(),
    references: [],
    referenceStyle: "ieee",
    declarationDate: todayISO(),
    place: "",
  };
}

export function sampleMeta(): ReportMeta {
  return {
    title: "Smart Attendance System Using Face Recognition",
    studentName: "Rahul Mehta",
    rollNumber: "210120110012",
    branch: "Computer Engineering",
    semester: "7",
    collegeName: "Government Engineering College, Ahmedabad",
    guideName: "Prof. S. R. Patel",
    academicYear: "2026-2027",
    teamMembers: "",
  };
}

/** Section titles like "Chapter 1" come from order, not from the stored title. */
export function chapterNumber(sections: ReportSection[], sectionId: string): number {
  const chapters = sections.filter((s) => s.type === "chapter");
  return chapters.findIndex((s) => s.id === sectionId) + 1;
}
