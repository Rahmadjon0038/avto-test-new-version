import { BarChart3, BookOpen, Ticket, Users, LayoutGrid, Shield, TriangleAlert, Video } from "lucide-react";

export type AdminSection = {
  key: string;
  title: string;
  icon: any;
};

export const adminSections: AdminSection[] = [
  {
    key: "overview",
    title: "Boshqaruv paneli",
    icon: BarChart3
  },
  {
    key: "users",
    title: "Foydalanuvchilar",
    icon: Users
  },
  {
    key: "topics",
    title: "Mavzular",
    icon: LayoutGrid
  },
  {
    key: "questions",
    title: "Savollar nomi",
    icon: BookOpen
  },
  {
    key: "tickets",
    title: "Biletlar",
    icon: Ticket
  },
  {
    key: "ticket-builder",
    title: "Bilet Constructor",
    icon: Ticket
  },
  {
    key: "videos",
    title: "Video darslar",
    icon: Video
  },
  {
    key: "road-signs",
    title: "Yo‘l belgilari",
    icon: TriangleAlert
  },
  {
    key: "subscriptions",
    title: "Obunalar",
    icon: Shield
  },
];

export function getAdminSection(key: string) {
  return adminSections.find((section) => section.key === key) || null;
}
