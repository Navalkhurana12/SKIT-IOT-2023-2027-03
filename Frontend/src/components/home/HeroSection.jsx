
import {
  Cpu,
  Package,
  ArrowRight,
} from "lucide-react";

function Hero() {
  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <section
      id="home"
      className="hero-section relative isolate flex min-h-[540px] items-center overflow-hidden lg:min-h-[540px]"
    >
      {/* Background Image */}
      <img
        src="https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=2000&q=90"
        alt="Electronic circuit board and IoT hardware"
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />

      {/* Background Overlay */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#06172f]/95 via-[#0b2850]/85 to-[#0b2850]/20" />

      {/* Hero Content */}
      <div className="mx-auto w-full max-w-[1600px] px-5 py-20 sm:px-10 lg:px-16">
        <div className="max-w-3xl text-white">

          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-400/15 px-4 py-2 text-sm font-medium text-cyan-100 backdrop-blur-md">
            <Cpu size={18} />
            SKIT IoT Lab
            <span className="mx-1 text-cyan-400">•</span>
            <span className="text-emerald-300">Innovation Hub</span>
          </div>

          {/* Heading */}
          <h2 className="text-4xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
            IoT Inventory
            <span className="block bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent">
              Management System
            </span>
          </h2>

          <h3 className="mt-5 text-xl font-semibold text-blue-100 sm:text-2xl">
            Smart Inventory. Smarter Campus.
          </h3>

          {/* Description */}
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-200 sm:text-lg">
            Manage IoT components, track inventory, and streamline access
            for students and faculty at SKIT.
          </p>

          {/* Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              onClick={() => scrollToSection("inventory")}
              className="group flex items-center gap-3 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-950/40 transition hover:-translate-y-1 hover:shadow-cyan-500/30"
            >
              <Package size={18} />
              Explore Components
              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </button>

            <button
              onClick={() => scrollToSection("about")}
              className="flex items-center gap-2 rounded-full border border-white/50 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#0b1f3a]"
            >
              Learn More
            </button>
          </div>

        </div>
      </div>
    </section>
  );
}

export default Hero;