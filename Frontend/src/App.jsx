import { useState } from "react";
import AuthPage from "./components/auth/AuthPage";

// Keep your other component imports.

function App() {
  const [showAuth, setShowAuth] = useState(false);

  if (showAuth) {
    return (
      <AuthPage onBack={() => setShowAuth(false)} />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Navbar onLogin={() => setShowAuth(true)} />

      <main>
        <Hero />
        <FeatureCards />

        <section className="mx-auto grid max-w-[1600px] grid-cols-1 gap-6 px-5 pb-12 sm:px-8 xl:grid-cols-[1fr_1.2fr_1.2fr]">
          <QuickStats />
          <UpcomingEvents />
          <FeaturedProjects />
        </section>

        <AboutSection />
        <InventorySection />
        <IotLabSection />
      </main>

      <Footer />
    </div>
  );
}

export default App;