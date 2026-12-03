"use client";
import { useEffect, useRef } from "react";
import { whenDeluxe } from "@/lib/deluxe-client";

// Deluxe Main's own sign-in / account menu button.
export default function AccountButton() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => whenDeluxe((d) => d && ref.current && d.button(ref.current)), []);
  return <div ref={ref} />;
}
