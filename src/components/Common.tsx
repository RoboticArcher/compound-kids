import { ArrowUpRight } from "lucide-react";
import { SITE_NAME } from "@/config/site";
import { statuses } from "@/lib/format";

export function Brand() {
  return (
    <a className="brand inline-flex items-center" href="#overview">
      <img src="/icon.svg" width="40" height="40" alt="" />
      {SITE_NAME}
    </a>
  );
}

export function Source({ href, children = "Source" }: { href: string; children?: React.ReactNode }) {
  return (
    <a className="source" href={href} target="_blank" rel="noopener noreferrer">
      {children} <ArrowUpRight size={14} aria-hidden />
    </a>
  );
}

export function Badge({ status }: { status: string }) {
  return <span className={"badge " + status}>{statuses[status]}</span>;
}
