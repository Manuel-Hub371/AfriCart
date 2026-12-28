"use client";

import { useRef, useState, type ReactNode } from "react";
import { Bold, Code2, Eye, Heading2, Italic, Link2, List, ListOrdered, Minus, Quote, Pencil } from "lucide-react";

function safeUrl(url: string) {
  return /^(https?:\/\/|mailto:)/i.test(url.trim()) ? url.trim() : null;
}

function inlineMarkdown(text: string, keyPrefix: string): ReactNode[] {
  const pattern = /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|__([^_]+)__|\*([^*]+)\*|_([^_]+)_)/g;
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text))) {
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));
    if (match[2] && match[3]) {
      const href = safeUrl(match[3]);
      nodes.push(href ? <a key={`${keyPrefix}-${match.index}`} href={href} target="_blank" rel="noreferrer" className="text-emerald-700 underline underline-offset-2">{match[2]}</a> : match[2]);
    } else if (match[4] || match[5]) {
      nodes.push(<strong key={`${keyPrefix}-${match.index}`}>{match[4] || match[5]}</strong>);
    } else {
      nodes.push(<em key={`${keyPrefix}-${match.index}`}>{match[6] || match[7]}</em>);
    }
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

function isBlockStart(line: string) {
  return /^(#{1,3}\s|[-*+]\s|\d+\.\s|>\s|---+$)/.test(line.trim());
}

/** Safe Markdown rendering without injecting raw HTML into the storefront. */
export function MarkdownDocument({ content, className = "" }: { content?: string | null; className?: string }) {
  const lines = (content || "").replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index].trimEnd();
    if (!line.trim()) { index += 1; continue; }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      const Tag = heading[1].length === 1 ? "h1" : heading[1].length === 2 ? "h2" : "h3";
      blocks.push(<Tag key={`heading-${index}`}>{inlineMarkdown(heading[2], `heading-${index}`)}</Tag>);
      index += 1;
      continue;
    }
    if (/^---+$/.test(line.trim())) {
      blocks.push(<hr key={`hr-${index}`} />);
      index += 1;
      continue;
    }
    if (/^>\s?/.test(line)) {
      const quote: string[] = [];
      while (index < lines.length && /^>\s?/.test(lines[index].trim())) quote.push(lines[index].trim().replace(/^>\s?/, "")), index += 1;
      blocks.push(<blockquote key={`quote-${index}`}>{quote.map((item, itemIndex) => <span key={itemIndex}>{inlineMarkdown(item, `quote-${index}-${itemIndex}`)}{itemIndex < quote.length - 1 && <br />}</span>)}</blockquote>);
      continue;
    }
    if (/^[-*+]\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^[-*+]\s+/.test(lines[index].trim())) items.push(lines[index].trim().replace(/^[-*+]\s+/, "")), index += 1;
      blocks.push(<ul key={`ul-${index}`}>{items.map((item, itemIndex) => <li key={itemIndex}>{inlineMarkdown(item, `ul-${index}-${itemIndex}`)}</li>)}</ul>);
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index].trim())) items.push(lines[index].trim().replace(/^\d+\.\s+/, "")), index += 1;
      blocks.push(<ol key={`ol-${index}`}>{items.map((item, itemIndex) => <li key={itemIndex}>{inlineMarkdown(item, `ol-${index}-${itemIndex}`)}</li>)}</ol>);
      continue;
    }

    const paragraph: string[] = [line];
    index += 1;
    while (index < lines.length && lines[index].trim() && !isBlockStart(lines[index])) paragraph.push(lines[index].trimEnd()), index += 1;
    blocks.push(<p key={`p-${index}`}>{paragraph.map((item, itemIndex) => <span key={itemIndex}>{inlineMarkdown(item, `p-${index}-${itemIndex}`)}{itemIndex < paragraph.length - 1 && <br />}</span>)}</p>);
  }

  return <div className={`policy-markdown ${className}`}>{blocks.length ? blocks : <p className="text-gray-400">No policy content has been published yet.</p>}</div>;
}

type ToolbarAction = { label: string; icon: ReactNode; before: string; after?: string; line?: boolean };

export function MarkdownEditor({ value, onChange, placeholder, template, guidance }: { value: string; onChange: (value: string) => void; placeholder: string; template: string; guidance: string[] }) {
  const [mode, setMode] = useState<"write" | "preview">("write");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const apply = (action: ToolbarAction) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = value.slice(start, end) || "your text";
    const replacement = action.line ? `${action.before}${selected}` : `${action.before}${selected}${action.after || action.before}`;
    onChange(`${value.slice(0, start)}${replacement}${value.slice(end)}`);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(start + replacement.length, start + replacement.length);
    });
  };

  const actions: ToolbarAction[] = [
    { label: "Heading", icon: <Heading2 className="h-4 w-4" />, before: "## ", line: true },
    { label: "Bold", icon: <Bold className="h-4 w-4" />, before: "**", after: "**" },
    { label: "Italic", icon: <Italic className="h-4 w-4" />, before: "*", after: "*" },
    { label: "Link", icon: <Link2 className="h-4 w-4" />, before: "[", after: "](https://example.com)" },
    { label: "Bulleted list", icon: <List className="h-4 w-4" />, before: "- ", line: true },
    { label: "Numbered list", icon: <ListOrdered className="h-4 w-4" />, before: "1. ", line: true },
    { label: "Quote", icon: <Quote className="h-4 w-4" />, before: "> ", line: true },
    { label: "Divider", icon: <Minus className="h-4 w-4" />, before: "\n---\n", line: true },
    { label: "Code", icon: <Code2 className="h-4 w-4" />, before: "`", after: "`" },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
        <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">Suggested content</p>
        <ul className="mt-2 grid gap-1 text-xs text-emerald-950 sm:grid-cols-2">
          {guidance.map((item) => <li key={item} className="flex gap-2"><span>•</span><span>{item}</span></li>)}
        </ul>
      </div>
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-gray-50 px-3 py-2">
          <div className="flex flex-wrap items-center gap-1">
            {actions.map((action) => <button key={action.label} type="button" title={action.label} onClick={() => apply(action)} className="rounded-lg p-2 text-gray-600 hover:bg-white hover:text-emerald-700" aria-label={action.label}>{action.icon}</button>)}
          </div>
          <div className="flex rounded-lg border border-gray-200 bg-white p-0.5 text-xs font-bold">
            <button type="button" onClick={() => setMode("write")} className={`rounded-md px-3 py-1.5 ${mode === "write" ? "bg-emerald-600 text-white" : "text-gray-500"}`}><Pencil className="mr-1 inline h-3.5 w-3.5" />Write</button>
            <button type="button" onClick={() => setMode("preview")} className={`rounded-md px-3 py-1.5 ${mode === "preview" ? "bg-emerald-600 text-white" : "text-gray-500"}`}><Eye className="mr-1 inline h-3.5 w-3.5" />Preview</button>
          </div>
        </div>
        {mode === "write" ? <textarea ref={textareaRef} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="min-h-[360px] w-full resize-y border-0 p-5 font-mono text-sm leading-7 text-gray-800 outline-none focus:ring-0" /> : <div className="min-h-[360px] p-5"><MarkdownDocument content={value} /></div>}
        <div className="flex items-center justify-between border-t border-gray-100 px-4 py-2 text-[11px] text-gray-400"><span>Markdown supported · {value.length.toLocaleString()} characters</span><button type="button" onClick={() => onChange(template)} className="font-bold text-emerald-700 hover:underline">Insert suggested template</button></div>
      </div>
    </div>
  );
}
