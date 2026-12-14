import { AlertCircleIcon } from "lucide-react";
import { Button } from "./Button";

export function SkeletonBox({ className = "h-16 w-full" }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-[#22221E] border border-[#302F29]/60 ${className}`}
    />
  );
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 bg-[#1B1B18] border border-[#302F29] rounded-xl">
      {icon && (
        <div className="w-11 h-11 rounded-lg bg-[#22221E] border border-[#302F29] flex items-center justify-center text-[#A09E95] mb-4">
          {icon}
        </div>
      )}
      <h3 className="text-sm font-semibold text-[#EAE9E3]">{title}</h3>
      {description && (
        <p className="text-xs text-[#77766F] mt-1.5 max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ title = "Something went wrong", message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-6 bg-[#1B1B18] border border-[#D66B6B]/30 rounded-xl">
      <div className="w-10 h-10 rounded-lg bg-[#D66B6B]/12 flex items-center justify-center text-[#D66B6B] mb-3">
        <AlertCircleIcon className="w-5 h-5" />
      </div>
      <h3 className="text-sm font-semibold text-[#EAE9E3]">{title}</h3>
      {message && (
        <p className="text-xs text-[#A09E95] mt-1 max-w-md">{message}</p>
      )}
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="mt-4">
          Try again
        </Button>
      )}
    </div>
  );
}
