import {
  Info,
  FolderKanban,
  CalendarDays,
  Package,
  Cpu,
  Boxes,
} from "lucide-react";

export const features = [
  {
    id: "about",
    title: "About Us",
    description: "Learn more about SKIT and its IoT initiatives.",
    icon: Info,
    color: "blue",
  },
  {
    id: "projects",
    title: "Projects",
    description: "Explore innovative projects developed by students.",
    icon: FolderKanban,
    color: "purple",
  },
  {
    id: "events",
    title: "Events",
    description: "Discover upcoming workshops and events.",
    icon: CalendarDays,
    color: "green",
  },
  {
    id: "inventory",
    title: "Inventory",
    description: "Explore and manage IoT components.",
    icon: Package,
    color: "orange",
  },
  {
    id: "iot-lab",
    title: "IoT Lab",
    description: "Discover the SKIT IoT laboratory.",
    icon: Cpu,
    color: "cyan",
  },
  {
    id: "home",
    title: "Home",
    description: "Return to the homepage.",
    icon: Boxes,
    color: "indigo",
  },
];

export const getColorClasses = (color) => {
  const colors = {
    blue: "bg-blue-100 text-blue-600",
    purple: "bg-purple-100 text-purple-600",
    green: "bg-green-100 text-green-600",
    orange: "bg-orange-100 text-orange-600",
    cyan: "bg-cyan-100 text-cyan-600",
    indigo: "bg-indigo-100 text-indigo-600",
  };

  return colors[color] || "bg-blue-100 text-blue-600";
};