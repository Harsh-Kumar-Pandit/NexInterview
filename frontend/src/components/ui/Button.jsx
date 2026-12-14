export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}) {
  const variants = {
    primary:
      "bg-[#9A87E8] text-[#11110F] hover:bg-[#a998ee] border border-transparent font-semibold",
    secondary:
      "bg-[#22221E] text-[#EAE9E3] hover:bg-[#2a2a25] border border-[#302F29] font-medium",
    ghost:
      "bg-transparent text-[#A09E95] hover:text-[#EAE9E3] hover:bg-[#22221E] border border-transparent font-medium",
    danger:
      "bg-[#D66B6B]/15 text-[#D66B6B] hover:bg-[#D66B6B]/25 border border-[#D66B6B]/30 font-medium",
    gold:
      "bg-[#C49A65]/15 text-[#C49A65] hover:bg-[#C49A65]/25 border border-[#C49A65]/30 font-medium",
    success:
      "bg-[#49B58A] text-[#11110F] hover:bg-[#57c296] border border-transparent font-semibold",
  };

  const sizes = {
    sm: "h-8 px-3 text-xs rounded-md gap-1.5",
    md: "h-9 px-4 text-sm rounded-lg gap-2",
    lg: "h-11 px-5 text-sm rounded-lg gap-2",
  };

  return (
    <button
      className={`inline-flex items-center justify-center transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
