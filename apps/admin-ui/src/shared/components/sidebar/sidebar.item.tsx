import Link from "next/link";
import React from "react";

export default function SidebarItem({ icon, title, isActive, href, onClick }: { title: string; icon: React.ReactNode; isActive?: boolean; href: string; onClick?: () => void }) {
  return (
    <Link href={href} onClick={onClick} className={`group flex h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-semibold transition-all ${isActive ? "bg-white text-[#242329] shadow-sm" : "text-[#74727d] hover:bg-white hover:text-[#242329]"}`}>
      <span className={`grid h-7 w-7 place-items-center rounded-lg transition ${isActive ? "bg-violet-50 text-violet-600" : "text-[#8d8997] group-hover:bg-violet-100 group-hover:text-violet-700"}`}>{icon}</span>
      <span>{title}</span>
      {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-400" />}
    </Link>
  );
}
