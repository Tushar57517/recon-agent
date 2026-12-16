"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, Copy, Download } from "lucide-react";

interface ReportViewProps {
  markdown: string;
  query: string;
}

export function ReportView({ markdown, query }: ReportViewProps) {
  const [copied, setCopied] = useState(false);

  if (!markdown) return null;

  async function handleCopy() {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownload() {
    const slug = query
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 40);
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug || "recon-report"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section id="memo" className="mx-auto max-w-6xl px-6 pt-16 pb-20">
      {/* Gilion-style Two-Column Editorial Section Header */}
      <div className="mb-10 grid gap-8 border-b border-black/[0.08] pb-10 md:grid-cols-12">
        <div className="md:col-span-6">
          <h2 className="text-2xl font-semibold tracking-tight text-[#111111] sm:text-3xl leading-[1.15]">
            Intelligence Briefing{" "}
            <span className="block text-[#8A8A8E]">
              Custom analysis rooted in verified market evidence
            </span>
          </h2>
        </div>

        <div className="flex flex-col justify-between md:col-span-6">
          <p className="text-sm leading-relaxed text-[#52525B]">
            Every pricing tier, technical claim, and positioning takeaway below has been
            cross-examined by our auditing layer and anchored to primary source URLs.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-medium text-white transition hover:bg-neutral-800"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Copied Markdown
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Memo
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/20 bg-white px-4 py-2 text-xs font-medium text-[#111111] transition hover:bg-neutral-50"
            >
              <Download className="h-3.5 w-3.5" />
              Export .md
            </button>
          </div>
        </div>
      </div>

      {/* Rendered Markdown Report */}
      <article className="rounded-2xl border border-black/[0.08] bg-white p-6 sm:p-10">
        <div className="space-y-5 text-[15px] leading-relaxed text-[#27272A] [&_a]:font-medium [&_a]:text-[#111111] [&_a]:underline [&_a]:decoration-black/30 [&_a]:underline-offset-4 hover:[&_a]:decoration-black [&_h2]:mt-8 [&_h2]:border-b [&_h2]:border-black/[0.08] [&_h2]:pb-2.5 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-[#111111] [&_h3]:mt-5 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-[#111111] [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_table]:my-6 [&_table]:w-full [&_table]:overflow-hidden [&_table]:rounded-lg [&_table]:border-collapse [&_td]:border [&_td]:border-black/10 [&_td]:p-3 [&_td]:text-sm [&_th]:border [&_th]:border-black/10 [&_th]:bg-neutral-50 [&_th]:p-3 [&_th]:text-left [&_th]:text-xs [&_th]:font-semibold [&_th]:tracking-wider [&_th]:text-[#111111] [&_th]:uppercase">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
        </div>
      </article>
    </section>
  );
}