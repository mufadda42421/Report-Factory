import Link from "next/link";

export const metadata = {
  title: "About — Report Factory",
  description: "Report Factory uses no AI. Your data stays on your device.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-200">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-xs font-bold text-white">
              RF
            </span>
            <span className="text-sm font-semibold text-slate-900">Report Factory</span>
          </Link>
          <Link href="/builder" className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white">
            Build my report
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-8 px-4 py-12">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">No AI. Your data stays with you.</h1>
          <p className="mt-3 text-slate-600">
            Report Factory is a simple formatting tool. It puts the words you type into a clean academic layout.
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">No AI is used</h2>
          <ul className="list-disc space-y-2 pl-5 text-slate-700">
            <li>There is no language model, no chatbot and no writing assistant.</li>
            <li>The app never writes sentences for you. All text comes from your typing.</li>
            <li>Headings, certificate and declaration text come from fixed templates of your chosen format preset.</li>
            <li>Figures and tables are numbered by plain counting code. References are arranged by a fixed formatter.</li>
            <li>There are no API keys for AI services anywhere in the app.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">Where your data lives</h2>
          <ul className="list-disc space-y-2 pl-5 text-slate-700">
            <li>Everything you type is saved in your own browser, using localStorage.</li>
            <li>There is no account, no sign-in and no server copy of your report.</li>
            <li>Images you add are resized and kept in your browser too.</li>
            <li>If you clear this site’s data in your browser, the report is gone. Export the DOCX or PDF to keep it.</li>
            <li>The DOCX and PDF files are made on your device. They are not uploaded.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">Free and offline</h2>
          <p className="text-slate-700">
            The app is free. After the page loads, you can keep working without a network connection. Your browser
            storage is the only place the report is kept.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">Check your college rules</h2>
          <p className="text-slate-700">
            Format presets follow common practice for GTU, Mumbai University, Pune University, VTU and a standard format.
            Your department may still want small changes, such as a different certificate wording or an extra page. Check
            the printed copy with your guide before you submit.
          </p>
        </section>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
          <h2 className="text-base font-semibold text-slate-900">Ready to start?</h2>
          <p className="mt-1 text-sm text-slate-600">Fill the form once. The app keeps your work as you type.</p>
          <Link
            href="/builder"
            className="mt-3 inline-flex h-10 items-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white"
          >
            Build my report
          </Link>
        </div>
      </main>
    </div>
  );
}
