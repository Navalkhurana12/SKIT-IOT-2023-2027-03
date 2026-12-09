
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Menu,
  X,
  Home,
  Info,
  FolderKanban,
  CalendarDays,
  Package,
  Cpu,
  Search,
  UserRound,
} from "lucide-react";

import skitLogo from "../../assets/skit_logo.png";
import swamijiPhoto from "../../assets/swamiji_photo.png";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { name: "Home", id: "home", icon: Home },
    { name: "About Us", id: "about", icon: Info },
    { name: "Projects", id: "projects", icon: FolderKanban },
    { name: "Events", id: "events", icon: CalendarDays },
    { name: "Inventory", id: "inventory", icon: Package },
    { name: "IoT Lab", id: "iot-lab", icon: Cpu },
  ];

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white shadow-md">

      {/* COLLEGE HEADER */}

      <div className="border-b border-slate-200 bg-[#fafafa]">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-1.5 sm:px-8 lg:px-12">

          {/* SKIT Logo */}
          <div className="flex shrink-0 items-center justify-center">
            <img
              src={skitLogo}
              alt="SKIT Logo"
              className="h-16 w-16 object-contain sm:h-20 sm:w-20 lg:h-24 lg:w-24"
            />
          </div>

          {/* Institute Details */}
          <div className="min-w-0 flex-1 text-center">

            <h1 className="font-serif text-base font-bold leading-tight text-[#444444] sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl">
              Swami Keshvanand Institute of Technology,
            </h1>

            <h2 className="mt-0.5 font-serif text-sm text-[#555555] sm:text-lg md:text-xl lg:text-2xl">
              Management & Gramothan, Jaipur
            </h2>

            <p className="mt-1 text-[9px] font-medium text-slate-700 sm:text-[10px] md:text-xs">
              (An Autonomous Institute Affiliated to Rajasthan Technical
              University, Kota)
            </p>

            <p className="mt-1 hidden text-[10px] font-medium text-emerald-700 sm:block md:text-xs">
              SKIT has been ranked no. 1 in Engineering Program in Rajasthan
              consecutively for the 7th year (2017-18 to 2023-24) by RTU, Kota
            </p>
          </div>

          {/* Swamiji Photo */}
          <div className="flex shrink-0 items-center justify-center">
            <img
              src={swamijiPhoto}
              alt="Swamiji"
              className="h-14 w-12 object-contain sm:h-20 sm:w-16 lg:h-24 lg:w-20"
            />
          </div>
        </div>
      </div>

      {/* APPLICATION NAVIGATION */}

      <div className="border-t border-blue-900/20 bg-[#263f78]">
        <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-5 py-1 sm:px-8 lg:px-10">

          {/* Desktop Navigation */}
          <nav className="hidden flex-1 items-center justify-evenly lg:flex">
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className="flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-white/95 transition duration-200 hover:bg-white/15 hover:text-cyan-200 xl:px-4"
                >
                  <Icon size={18} strokeWidth={2} />
                  {item.name}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            <button
              aria-label="Search"
              className="rounded-full p-2 text-white transition hover:bg-white/15 hover:text-cyan-200"
            >
              <Search size={21} />
            </button>

            <button
              onClick={() => navigate("/login")}
              className="flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-bold text-[#263f78] shadow-md transition hover:bg-cyan-100"
            >
              <UserRound size={17} />
              Login
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="ml-auto rounded-lg p-2 text-white hover:bg-white/15 lg:hidden"
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <nav className="border-t border-white/15 bg-[#263f78] px-5 py-3 lg:hidden">

            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium text-white transition hover:bg-white/15"
                >
                  <Icon size={18} />
                  {item.name}
                </button>
              );
            })}

            <button
              onClick={() => {
                setMenuOpen(false);
                navigate("/login");
              }}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[#263f78]"
            >
              <UserRound size={17} />
              Login
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}

export default Navbar;
