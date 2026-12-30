import React, { useState } from "react";
import { Copy, Check, Hash } from "lucide-react";

interface HashDisplayProps {
  label: string;
  hash: string;
  truncate?: boolean;
}

export const HashDisplay: React.FC<HashDisplayProps> = ({
  label,
  hash,
  truncate = false,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const displayText = truncate
    ? `${hash.slice(0, 10)}...${hash.slice(-8)}`
    : hash;

  return (
    <div className="flex flex-col gap-1 text-xs">
      <div className="flex items-center justify-between text-slate-400 font-medium">
        <span className="flex items-center gap-1">
          <Hash className="w-3 h-3 text-blue-400" />
          {label}
        </span>
        <button
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-800 text-slate-400 hover:text-blue-300 transition-colors"
          title="Copy full hash"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-[10px] text-emerald-400 font-mono">COPIED</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span className="text-[10px]">COPY</span>
            </>
          )}
        </button>
      </div>
      <div className="p-2 rounded bg-slate-900/90 border border-slate-800 font-mono text-slate-300 break-all select-all text-[11px] leading-relaxed">
        {displayText}
      </div>
    </div>
  );
};
