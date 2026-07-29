import type { Metadata } from "next";
import { HomeContent } from "@/components/home/home-content";
import "./home.css";

export const metadata: Metadata = {
  title: "Small tasks, serious talent",
};

export default function HomePage() {
  return <HomeContent />;
}
