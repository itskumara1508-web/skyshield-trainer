/**
 * SkyShield Ops - Refined Status & Classification Pill Badge
 */

import React from 'react';

export function Badge({
  children,
  label,
  category,
  variant,
  size = 'md',
  className = '',
  dot = false,
}) {
  const activeType = (category || variant || 'default').toLowerCase();

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 tracking-wide',
    md: 'text-[11px] px-2.5 py-0.5 tracking-wide',
    lg: 'text-xs px-3 py-1 tracking-wider font-semibold',
  };

  const variantClasses = {
    hostile: 'bg-[#E5484D]/15 text-[#FF6B70] border border-[#E5484D]/35',
    friendly: 'bg-[#2ED47A]/15 text-[#2ED47A] border border-[#2ED47A]/35',
    benign: 'bg-[#56B4E9]/15 text-[#6EC2F2] border border-[#56B4E9]/35',
    unknown: 'bg-[#F5A623]/15 text-[#F5B841] border border-[#F5A623]/35',
    laser: 'bg-[#C6F135]/15 text-[#C6F135] border border-[#C6F135]/35',
    military: 'bg-white/[0.06] text-[#D8DCE3] border border-white/[0.1]',
    default: 'bg-white/[0.05] text-[#B6BCC6] border border-white/[0.08]',
  };

  const dotColors = {
    hostile: 'bg-[#E5484D] animate-pulse',
    friendly: 'bg-[#2ED47A]',
    benign: 'bg-[#56B4E9]',
    unknown: 'bg-[#F5A623] animate-pulse',
    laser: 'bg-[#C6F135]',
    military: 'bg-[#8C919B]',
    default: 'bg-[#8C919B]',
  };

  const content = label || children || activeType;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium capitalize transition-colors ${
        sizeClasses[size] || sizeClasses.md
      } ${variantClasses[activeType] || variantClasses.default} ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            dotColors[activeType] || dotColors.default
          }`}
        />
      )}
      {content}
    </span>
  );
}

export default Badge;
