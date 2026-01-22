import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";

interface MainLayoutProps {
  children: React.ReactNode;
  activeMenu?: string;
}

function MainLayout({ children, activeMenu = "notes" }: MainLayoutProps) {
  const [currentMenu, setCurrentMenu] = useState(activeMenu);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return (
    <div className="h-screen w-full bg-gray-900 flex overflow-hidden">
      {/* Sidebar - Desktop */}
      <Sidebar activeMenu={currentMenu} setActiveMenu={setCurrentMenu} />

      {/* Main Content */}
      <div
        className={`flex-1 flex flex-col overflow-hidden ${
          isMobile ? "pt-16" : ""
        }`}
      >
        {/* Content Area */}
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export default MainLayout;
