import { ReactNode } from "react";
import DashboardLayout from "@/components/business/dashboard-layout";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayoutWrapper({ children }: DashboardLayoutProps) {
  return <DashboardLayout>{children}</DashboardLayout>;
}