import {
  BriefcaseBusiness,
  CircleDollarSign,
  Code2,
  Megaphone,
  Palette,
  PenLine,
} from "lucide-react";

export const APP_NAME = "SkillSwap";
export const CONTACT_EMAIL = "hello@skillswap.dev";
export const WHATSAPP = "01625337883";

export const TASK_CATEGORIES = [
  "Design",
  "Writing",
  "Development",
  "Marketing",
  "Other",
] as const;

export const CATEGORY_META = [
  {
    name: "Design",
    icon: Palette,
    description: "Brand identity, graphics, and product visuals.",
    tone: "coral",
  },
  {
    name: "Writing",
    icon: PenLine,
    description: "Articles, copywriting, editing, and research.",
    tone: "gold",
  },
  {
    name: "Development",
    icon: Code2,
    description: "Web builds, fixes, integrations, and automation.",
    tone: "blue",
  },
  {
    name: "Marketing",
    icon: Megaphone,
    description: "Campaigns, social media, and audience growth.",
    tone: "violet",
  },
  {
    name: "Other",
    icon: BriefcaseBusiness,
    description: "Flexible help for every other business need.",
    tone: "green",
  },
] as const;

export const PAYMENT_FEE_RATE = 0.1;

export const EMPTY_STATS = {
  users: 0,
  tasks: 0,
  payouts: 0,
};

export const PLATFORM_STEPS = [
  {
    number: "01",
    title: "Post a clear brief",
    text: "Share your goal, budget, and timeline in a few focused fields.",
  },
  {
    number: "02",
    title: "Compare proposals",
    text: "Review tailored offers from specialists who are ready to begin.",
  },
  {
    number: "03",
    title: "Hire with confidence",
    text: "Pay securely, follow the work, and review the final delivery.",
  },
] as const;

export const DASHBOARD_DESCRIPTIONS = {
  client: "Shape the brief. Choose the talent. Move work forward.",
  freelancer: "Find focused work and turn your skills into momentum.",
  admin: "Keep the marketplace healthy, trusted, and transparent.",
};

export const featureIcons = {
  briefcase: BriefcaseBusiness,
  payment: CircleDollarSign,
};
