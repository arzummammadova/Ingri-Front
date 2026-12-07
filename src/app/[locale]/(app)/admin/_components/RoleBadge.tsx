import { Badge } from "@/components/ui/badge";

const tone = { admin: "peach", moderator: "mint" } as const;

export default function RoleBadge({ role, label }: { role: string; label?: string }) {
  return <Badge variant={tone[role as keyof typeof tone] || "lilac"}>{label || role}</Badge>;
}
