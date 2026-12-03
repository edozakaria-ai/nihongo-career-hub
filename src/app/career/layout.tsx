import type { ReactNode } from "react";
import { CareerSubNav } from "@/components/career/CareerSubNav";

export default function CareerLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <CareerSubNav />
      {children}
    </>
  );
}
