export function Card({ className = "", children, ...props }) {
  return (
    <div
      className={`bg-[#1B1B18] border border-[#302F29] rounded-xl ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = "" }) {
  return (
    <div
      className={`flex items-center justify-between gap-4 px-5 py-4 border-b border-[#302F29] ${className}`}
    >
      <div>
        <h3 className="text-sm font-semibold text-[#EAE9E3]">{title}</h3>
        {subtitle && <p className="text-xs text-[#77766F] mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
