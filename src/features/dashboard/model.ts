import type {
  DashboardAction,
  DashboardStatusBadge,
  SidebarGroup,
} from "../../shared/types/dashboard";

export const sidebarGroups: SidebarGroup[] = [
  {
    title: "聊天",
    items: [{ label: "聊天", icon: "chat", active: true }],
  },
  {
    title: "控制",
    items: [
      { label: "概览", icon: "bars" },
      { label: "频道", icon: "link" },
      { label: "实例", icon: "code" },
      { label: "会话", icon: "file" },
      { label: "使用情况", icon: "chart" },
      { label: "定时任务", icon: "spark" },
    ],
  },
  {
    title: "代理",
    items: [
      { label: "代理", icon: "folder" },
      { label: "技能", icon: "bolt" },
      { label: "节点", icon: "monitor" },
    ],
  },
  {
    title: "设置",
    items: [
      { label: "配置", icon: "gear" },
      { label: "调试", icon: "bug" },
      { label: "日志", icon: "book" },
    ],
  },
  {
    title: "资源",
    items: [],
  },
];

export const topBadges: DashboardStatusBadge[] = [
  { tone: "version", label: "版本", value: "2026.3.8" },
  { tone: "healthy", label: "健康状况", value: "正常" },
];

export const toolbarActions: DashboardAction[] = [
  { label: "刷新", icon: "refresh" },
  { label: "分支", icon: "branch", accent: true },
  { label: "扫描", icon: "scan" },
  { label: "计时", icon: "clock", accent: true },
];

export const dashboardHero = {
  title: "聊天",
  description: "用于快速干预的直接网关聊天会话。",
  sessionLabel: "Main Session",
  composerPlaceholder:
    "Message (↩ to send, Shift+↩ for line breaks, paste images)",
  secondaryActionLabel: "+ New session",
  primaryActionLabel: "Send",
};
