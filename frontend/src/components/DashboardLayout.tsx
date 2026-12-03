import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { Activity, LayoutDashboard, Upload, FileText, Settings, Bell, Search, ChevronRight, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { auth } from "../firebase"; // adjust path if needed
import { onAuthStateChanged, signOut } from "firebase/auth";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: Upload, label: "Upload Scan", path: "/upload" },
  { icon: FileText, label: "Reports", path: "/reports" },
  { icon: Settings, label: "Settings", path: "/settings" },
];

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();

const [user, setUser] = useState<any>(null);
const [notifications, setNotifications] = useState<any[]>([]);
const [showNotifications, setShowNotifications] = useState(false);

useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
    setUser(currentUser);
  });

  return () => unsubscribe();
}, []);
useEffect(() => {
  const loadNotifications = () => {
    const saved = localStorage.getItem("mammoNotifications");

    if (saved) {
      setNotifications(JSON.parse(saved));
    } else {
      setNotifications([]);
    }
  };

  loadNotifications();

  // Detect notifications created in another tab
  window.addEventListener("storage", loadNotifications);

  // Detect notifications created inside the same app
  window.addEventListener(
    "mammo-notification",
    loadNotifications
  );

  return () => {
    window.removeEventListener("storage", loadNotifications);
    window.removeEventListener(
      "mammo-notification",
      loadNotifications
    );
  };
}, []);
const unreadCount = notifications.filter(
  (notification) => !notification.read
).length;

const initials =
  user?.displayName
    ?.split(" ")
    .map((name: string) => name[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) ||
  user?.email?.substring(0, 2).toUpperCase() ||
  "DR";
  const markAllNotificationsAsRead = () => {
  const updatedNotifications = notifications.map(
    (notification) => ({
      ...notification,
      read: true,
    })
  );

  setNotifications(updatedNotifications);

  localStorage.setItem(
    "mammoNotifications",
    JSON.stringify(updatedNotifications)
  );
};

const handleLogout = async () => {
  await signOut(auth);
  navigate("/");
};

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 bg-sidebar flex flex-col fixed left-0 top-0 h-screen z-40 border-r border-sidebar-border shadow-[2px_0_12px_hsl(210_30%_50%/0.08)]">
        

        {/* Logo */}
        <div className="flex items-center gap-2.5 px-6 h-16 border-b border-sidebar-border">
  <div className="w-8 h-8 flex items-center justify-center">
    <img
      src="/mammoai-logo-fixed.png"
      alt="MammoAI Logo"
      className="w-8 h-8 object-contain"
    />
  </div>

  <span className="font-bold text-sidebar-foreground text-lg tracking-tight">
    MammoAI
  </span>
  </div>



        {/* Nav */}
        <nav className="flex-1 py-6 px-3 space-y-1">
          <p className="text-sidebar-foreground/40 text-[10px] font-semibold uppercase tracking-widest px-3 mb-3">Navigation</p>
          {navItems.map((item) => {
            const active = location.pathname === item.path || (item.path !== "/dashboard" && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group",
                  active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                <span className="flex-1">{item.label}</span>
                {active && <ChevronRight className="w-3 h-3 opacity-70" />}
              </Link>
            );
          })}
        </nav>

        {/* User profile at bottom */}
     <div className="p-4 border-t border-sidebar-border">
  <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-sidebar-accent transition-colors group">
    <Avatar className="w-8 h-8">
      <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-xs font-semibold">
        {initials}
      </AvatarFallback>
    </Avatar>

    <div className="flex-1 min-w-0">
      <p className="text-sidebar-foreground text-sm font-medium truncate">
        {user?.displayName || "Doctor"}
      </p>

      <p className="text-sidebar-foreground/50 text-xs truncate">
        {user?.email}
      </p>
    </div>

    <LogOut
      onClick={handleLogout}
      className="w-4 h-4 cursor-pointer text-sidebar-foreground/40 hover:text-sidebar-foreground"
    />
  </div>
</div>
</aside>

      {/* Main content */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="h-16 bg-card border-b border-border flex items-center justify-end px-6 sticky top-0 z-30">
          
          <div className="flex items-center gap-3">
            <div className="relative">

  <Button
    variant="ghost"
    size="icon"
    className="relative w-9 h-9"
    onClick={() => {
      setShowNotifications(!showNotifications);

      if (!showNotifications) {
        markAllNotificationsAsRead();
      }
    }}
  >
    <Bell className="w-4 h-4 text-muted-foreground" />

    {/* Red dot only when unread notifications exist */}
    {unreadCount > 0 && (
      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-destructive" />
    )}
  </Button>


  {/* Notification Dropdown */}
  {showNotifications && (
    <div className="absolute right-0 top-11 w-96 bg-card border border-border rounded-xl shadow-xl z-50">

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">

        <div>
          <h3 className="font-semibold text-foreground">
            Notifications
          </h3>

          <p className="text-xs text-muted-foreground mt-0.5">
            {notifications.length === 0
              ? "No notifications"
              : `${notifications.length} notification${
                  notifications.length > 1 ? "s" : ""
                }`}
          </p>
        </div>

        {unreadCount > 0 && (
          <span className="text-xs text-primary">
            {unreadCount} unread
          </span>
        )}

      </div>


      {/* Notifications */}
      <div className="max-h-80 overflow-y-auto">

        {notifications.length === 0 ? (

          <div className="py-10 text-center">

            <Bell className="w-8 h-8 mx-auto text-muted-foreground/40 mb-2" />

            <p className="text-sm text-muted-foreground">
              You're all caught up
            </p>

          </div>

        ) : (

          notifications.map((notification) => (

            <div
              key={notification.id}
              className={`px-4 py-3 border-b border-border last:border-0 ${
                !notification.read
                  ? "bg-primary/5"
                  : ""
              }`}
            >

              <div className="flex items-start gap-3">

                {!notification.read && (
                  <span className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                )}

                <div className="flex-1">

                  <p className="text-sm font-semibold text-foreground">
                    {notification.title}
                  </p>

                  <p className="text-sm text-muted-foreground mt-1">
                    {notification.message}
                  </p>

                  <p className="text-xs text-muted-foreground mt-1">
                    {notification.time}
                  </p>

                </div>

              </div>

            </div>

          ))

        )}

      </div>

    </div>
  )}

</div>
            <Avatar className="w-8 h-8 cursor-pointer">
             <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
  {initials}
</AvatarFallback>
            </Avatar>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
