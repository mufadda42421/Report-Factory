import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  FileDown,
  FileText,
  Image as ImageIcon,
  Layers,
  ListOrdered,
  ShieldCheck,
  Smartphone,
  WifiOff,
} from "lucide-react";

import { LandingMotion } from "@/components/LandingMotion";

const FEATURES = [
  {
    icon: Layers,
    title: "Chapter builder",
    text: "Start from a ready outline of six chapters, references and appendix. Add, rename, reorder or delete any section.",
  },
  {
    icon: FileText,
    title: "Live page preview",
    text: "See the cover, certificate, index and every chapter exactly as it will print, with real page breaks.",
  },
  {
    icon: ImageIcon,
    title: "Figures and tables",
    text: "Upload a diagram, write the caption and the app numbers it as Figure 2.1. The list of figures builds itself.",
  },
  {
    icon: BarChart3,
    title: "Chart maker",
    text: "Type a small table of numbers. Pick bar, line or pie. Insert the chart into a chapter as a numbered figure.",
  },
  {
    icon: ListOrdered,
    title: "IEEE or APA references",
    text: "Add author, title, year, publisher or link. A fixed formatter arranges the entry. Nothing is looked up.",
  },
  {
    icon: FileDown,
    title: "DOCX and PDF export",
    text: "One click each. Real heading styles, A4 pages, correct margins, roman numerals for front matter.",
  },
];

const STEPS = [
  "Fill in your title, name, roll number, branch, college and guide.",
  "Pick your university format preset. Margins, fonts and page numbers change with it.",
  "Write each chapter. Add figures, tables and charts with captions.",
  "Export the DOCX and print the PDF. Keep both files for submission.",
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#fbfaf7]">
      <LandingMotion />
      <header className="border-b border-slate-200 bg-white/80">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-900 text-sm font-bold text-white">
              RF
            </span>
            <span className="text-base font-semibold tracking-tight text-slate-900">Report Factory</span>
          </Link>
          <nav className="ml-auto flex items-center gap-2 text-sm">
            <Link href="/about" className="rounded-md px-3 py-1.5 text-slate-600 hover:bg-slate-100">
              About
            </Link>
            <Link
              href="/builder"
              className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-3 py-1.5 font-medium text-white hover:bg-slate-800"
            >
              Build my report <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-[1.05fr,0.95fr] lg:py-20">
          <div>
            <span className="rf-enter inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" /> Free · No sign-in · No AI · Works offline
            </span>
            <h1 className="rf-enter rf-delay-1 mt-5 text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              Your college project report, formatted and ready to print.
            </h1>
            <p className="rf-enter rf-delay-2 mt-4 max-w-xl text-lg leading-relaxed text-slate-600">
              Fill one form. Report Factory lays out the cover page, certificate, declaration, index and all your
              chapters in a proper academic format. Then you download the Word file and the PDF.
            </p>
            <div className="rf-enter rf-delay-3 mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/builder"
                className="group inline-flex h-12 items-center gap-2 rounded-lg bg-slate-900 px-6 text-base font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-lg"
              >
                Build my report <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/about"
                className="inline-flex h-12 items-center rounded-lg border border-slate-300 bg-white px-5 text-base font-medium text-slate-800 transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-md"
              >
                How it works
              </Link>
            </div>
            <ul className="rf-enter rf-delay-4 mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-1.5">
                <WifiOff className="h-4 w-4 text-slate-400" /> Your data stays in this browser
              </li>
              <li className="flex items-center gap-1.5">
                <Smartphone className="h-4 w-4 text-slate-400" /> Works on a phone
              </li>
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="rf-glow absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-amber-100 via-white to-sky-100 blur-xl" />
            <div className="rf-enter-scale rf-delay-2 overflow-hidden rounded-xl border border-slate-300 bg-white shadow-[0_18px_50px_-12px_rgba(15,23,42,0.25)] transition-transform duration-500 hover:-translate-y-1">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
                <span>Sample report · GTU format · A4</span>
                <span>Cover page</span>
              </div>
              <div className="px-6 py-8 font-serif text-[11px] leading-relaxed text-slate-900">
                <p className="text-center text-[12px] font-bold uppercase">
                  Government Engineering College, Ahmedabad
                </p>
                <div className="my-4 text-center">
                  <p className="text-[9px] font-semibold tracking-wide">A PROJECT REPORT ON</p>
                  <p className="mt-2 text-[13px] font-bold uppercase leading-snug">
                    Smart Attendance System Using Face Recognition
                  </p>
                </div>
                <p className="text-center text-[9px]">
                  Submitted in partial fulfilment of the requirements for Semester 7 of Computer Engineering
                </p>
                <div className="mt-5 space-y-0.5 text-center">
                  <p className="text-[9px] font-semibold">SUBMITTED BY</p>
                  <p className="text-[11px] font-bold">Rahul Mehta</p>
                  <p className="text-[9px]">Roll No.: 210120110012</p>
                </div>
                <div className="mt-4 space-y-0.5 text-center">
                  <p className="text-[9px] font-semibold">UNDER THE GUIDANCE OF</p>
                  <p className="text-[11px] font-bold">Prof. S. R. Patel</p>
                </div>
                <p className="mt-4 text-center text-[9px]">Academic Year: 2026-2027</p>
                <div className="mt-6 space-y-1 border-t border-slate-200 pt-3 text-[8px] text-slate-500">
                  <div className="flex justify-between">
                    <span>Chapter 1: Introduction</span>
                    <span>1</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Chapter 2: Literature Survey</span>
                    <span>4</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Figure 2.1: Comparison of related work</span>
                    <span>6</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-12">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900" data-reveal>
              What it does
            </h2>
            <p className="mt-2 max-w-2xl text-slate-600" data-reveal data-reveal-delay="80">
              It is a formatter, not a writer. You write the words. The app works out the layout.
            </p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    data-reveal
                    data-reveal-delay={String(index * 70)}
                    className="rf-reveal group rounded-xl border border-slate-200 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_14px_30px_-16px_rgba(15,23,42,0.4)]"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white transition-transform duration-300 group-hover:scale-110">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="mt-3 text-base font-semibold text-slate-900">{feature.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{feature.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-2">
          <div data-reveal>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Who it is for</h2>
            <p className="mt-2 text-slate-600">Made for final year diploma and degree students in India.</p>
            <ul className="mt-4 space-y-2 text-slate-700">
              <li>BE / B.Tech / BCA / BSc students who must submit a project report.</li>
              <li>Teams of two to four students, with all names on the cover.</li>
              <li>Students who want the college format done right the first time.</li>
              <li>Anyone who does not want to fight with margins and page numbers in Word.</li>
            </ul>
            <p className="mt-4 text-sm text-slate-500">
              Format presets: GTU, Mumbai University, Pune University, VTU and a standard format.
            </p>
          </div>
          <div data-reveal data-reveal-delay="120">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">How it works</h2>
            <ol className="mt-4 space-y-3">
              {STEPS.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                    {index + 1}
                  </span>
                  <span className="text-slate-700">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-t border-slate-200 bg-slate-900">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-12 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-white">Start with an empty form.</h2>
              <p className="mt-1 text-slate-300">It is free. There is nothing to install and no account to make.</p>
            </div>
            <Link
              href="/builder"
              className="group inline-flex h-12 items-center gap-2 rounded-lg bg-white px-6 text-base font-medium text-slate-900 transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-100 hover:shadow-lg"
            >
              Build my report <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>Report Factory · free project report maker for college students in India</span>
          <Link href="/about" className="hover:text-slate-800">
            No AI · data stays on your device
          </Link>
        </div>
      </footer>
    </div>
  );
}
