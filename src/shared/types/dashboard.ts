export type IconName =
  | "bars"
  | "book"
  | "bolt"
  | "branch"
  | "bug"
  | "chat"
  | "clock"
  | "code"
  | "cog"
  | "file"
  | "folder"
  | "gear"
  | "link"
  | "menu"
  | "monitor"
  | "moon"
  | "refresh"
  | "scan"
  | "spark";

export type SidebarItem = {
  label: string;
  icon: IconName;
  active?: boolean;
};

export type SidebarGroup = {
  title: string;
  items: SidebarItem[];
};

export type DashboardStatusBadge = {
  tone: "version" | "healthy";
  label: string;
  value: string;
};

export type DashboardAction = {
  label: string;
  icon: IconName;
  accent?: boolean;
};

export type DashboardHero = {
  title: string;
  description: string;
  sessionLabel: string;
  composerPlaceholder: string;
  secondaryActionLabel: string;
  primaryActionLabel: string;
};
