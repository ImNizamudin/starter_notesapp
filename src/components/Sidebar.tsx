import { useState, useEffect } from "react";
import {
  FileText,
  Image,
  User,
  LogOut,
  ShoppingBag,
  Package,
  BookOpen,
  Menu,
  X,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/auth";

interface SidebarProps {
  activeMenu: string;
  setActiveMenu: (menu: string) => void;
}

function Sidebar({ activeMenu, setActiveMenu }: SidebarProps) {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { id: "notes", icon: FileText, label: "Workspace", path: "/" },
    { id: "exams", icon: BookOpen, label: "Soal Ujian", path: "/cbt" },
    { id: "shop", icon: ShoppingBag, label: "Toko", path: "/shop" },
    {
      id: "inventory",
      icon: Package,
      label: "Penyimpanan",
      path: "/inventory",
    },
    { id: "media", icon: Image, label: "Media", path: "/media" },
    { id: "profile", icon: User, label: "Profil", path: "/profile" },
  ];

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleLogout = () => {
    logout();
    if (isMobile) setMobileMenuOpen(false);
  };

  const handleMenuClick = (item: any) => {
    setActiveMenu(item.id);
    if (item.path !== location.pathname) {
      navigate(item.path);
    }
    if (isMobile) {
      setMobileMenuOpen(false);
    }
  };

  const getIsActive = (item: any) => {
    return activeMenu === item.id || location.pathname === item.path;
  };

  const getMenuColor = (menuId: string) => {
    const colors: Record<string, { bg: string; shadow: string }> = {
      notes: { bg: "bg-blue-600", shadow: "shadow-blue-500/25" },
      exams: { bg: "bg-emerald-600", shadow: "shadow-emerald-500/25" },
      shop: { bg: "bg-purple-600", shadow: "shadow-purple-500/25" },
      inventory: { bg: "bg-amber-600", shadow: "shadow-amber-500/25" },
      media: { bg: "bg-pink-600", shadow: "shadow-pink-500/25" },
      profile: { bg: "bg-indigo-600", shadow: "shadow-indigo-500/25" },
    };
    return (
      colors[menuId] || { bg: "bg-blue-600", shadow: "shadow-blue-500/25" }
    );
  };

  const DesktopSidebar = () => (
    <div
      className={`${
        sidebarExpanded ? "w-64" : "w-16"
      } bg-gray-800/50 backdrop-blur-xl border-r border-gray-700/50 transition-all duration-300 flex-col h-full hidden md:flex`}
      onMouseEnter={() => setSidebarExpanded(true)}
      onMouseLeave={() => setSidebarExpanded(false)}
    >
      {/* Logo */}
      <div className="p-4 border-b border-gray-700/50">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-blue-500 rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          {sidebarExpanded && (
            <h1 className="text-lg font-bold text-gray-100 whitespace-nowrap">
              ModernNotes
            </h1>
          )}
        </div>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 py-4">
        <div className="space-y-2 px-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = getIsActive(item);
            const colors = getMenuColor(item.id);

            return (
              <button
                key={item.id}
                onClick={() => handleMenuClick(item)}
                className={`w-full flex items-center space-x-3 px-3 py-3 rounded-xl transition-all duration-200 bg-transparent group ${
                  isActive
                    ? `${colors.bg} text-white shadow-lg ${colors.shadow}`
                    : "text-gray-400 hover:text-gray-200 hover:bg-gray-700/50"
                }`}
              >
                <Icon
                  className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-white" : ""}`}
                />
                {sidebarExpanded && (
                  <span className="font-medium whitespace-nowrap">
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* User Info & Logout */}
      <div className="p-2 border-t border-gray-700/50">
        {sidebarExpanded && user?.email && (
          <div className="mb-3 px-3 py-2 bg-gray-700/50 rounded-lg">
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-300 truncate">
                {user?.email}
              </span>
            </div>
            {/* Show user points if available */}
            {user?.points !== undefined && (
              <div className="flex items-center space-x-2 mt-2">
                <div className="w-4 h-4 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full flex items-center justify-center">
                  <span className="text-xs font-bold text-white">P</span>
                </div>
                <span className="text-sm text-amber-300 font-medium">
                  {user.points.toLocaleString()} Points
                </span>
              </div>
            )}
          </div>
        )}

        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 p-3 lg:justify-center text-gray-400 hover:text-red-400 hover:bg-gray-700/50 rounded-xl transition-all duration-200 bg-transparent"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {sidebarExpanded && (
            <span className="font-medium whitespace-nowrap">Logout</span>
          )}
        </button>
      </div>
    </div>
  );

  const MobileSidebar = () => (
    <>
      {/* Hamburger Button */}
      <button
        onClick={() => setMobileMenuOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-gray-800/90 backdrop-blur-sm rounded-lg text-gray-300 hover:text-white hover:bg-gray-700/90 transition-all"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Overlay */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <div
        className={`md:hidden fixed top-0 left-0 h-full bg-gray-800/95 backdrop-blur-xl border-r border-gray-700/50 z-50 transition-transform duration-300 ease-in-out ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        } w-64 flex flex-col`}
      >
        {/* Header dengan close button */}
        <div className="p-4 border-b border-gray-700/50 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-blue-500 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-bold text-gray-100 whitespace-nowrap">
              ModernNotes
            </h1>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 py-4 overflow-y-auto">
          <div className="space-y-2 px-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = getIsActive(item);
              const colors = getMenuColor(item.id);

              return (
                <button
                  key={item.id}
                  onClick={() => handleMenuClick(item)}
                  className={`w-full flex items-center space-x-3 px-3 py-3 rounded-xl transition-all duration-200 bg-transparent group ${
                    isActive
                      ? `${colors.bg} text-white shadow-lg ${colors.shadow}`
                      : "text-gray-400 hover:text-gray-200 hover:bg-gray-700/50"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-white" : ""}`}
                  />
                  <span className="font-medium whitespace-nowrap">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* User Info & Logout */}
        <div className="p-4 border-t border-gray-700/50">
          {user?.email && (
            <div className="mb-3 px-3 py-2 bg-gray-700/50 rounded-lg">
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-300 truncate">
                  {user?.email}
                </span>
              </div>
              {/* Show user points if available */}
              {user?.points !== undefined && (
                <div className="flex items-center space-x-2 mt-2">
                  <div className="w-4 h-4 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full flex items-center justify-center">
                    <span className="text-xs font-bold text-white">P</span>
                  </div>
                  <span className="text-sm text-amber-300 font-medium">
                    {user.points.toLocaleString()} Points
                  </span>
                </div>
              )}
            </div>
          )}

          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 p-3 text-gray-400 hover:text-red-400 hover:bg-gray-700/50 rounded-xl transition-all duration-200 bg-transparent"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            <span className="font-medium whitespace-nowrap">Logout</span>
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      <DesktopSidebar />
      <MobileSidebar />
    </>
  );
}

export default Sidebar;
