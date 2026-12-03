import { useEffect, useState } from "react";
import {
  Moon,
  Sun,
  Bell,
  User,
  Info,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { auth } from "@/firebase";
import { signOut, updateProfile } from "firebase/auth";
import { useNavigate } from "react-router-dom";



export default function SettingsPage() {

  const navigate = useNavigate();

  const user = auth.currentUser;
  const [name, setName] = useState(user?.displayName || "");
const [editingName, setEditingName] = useState(false);
const [nameError, setNameError] = useState("");

  const [theme, setTheme] = useState(
    localStorage.getItem("theme") || "light"
  );

 const [notifyAnalysis, setNotifyAnalysis] = useState(
  JSON.parse(localStorage.getItem("notifyAnalysis") ?? "true")
);

const [notifyCancer, setNotifyCancer] = useState(
  JSON.parse(localStorage.getItem("notifyCancer") ?? "true")
);

const [notifyQuality, setNotifyQuality] = useState(
  JSON.parse(localStorage.getItem("notifyQuality") ?? "true")
);


  useEffect(() => {
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }

  localStorage.setItem("theme", theme);
}, [theme]);
useEffect(() => {
  localStorage.setItem(
    "notifyAnalysis",
    JSON.stringify(notifyAnalysis)
  );

  localStorage.setItem(
    "notifyCancer",
    JSON.stringify(notifyCancer)
  );

  localStorage.setItem(
    "notifyQuality",
    JSON.stringify(notifyQuality)
  );
}, [notifyAnalysis, notifyCancer, notifyQuality]);
const handleSaveName = async () => {
  const trimmedName = name.trim();

  // Only letters, numbers and spaces
  const nameRegex = /^[A-Za-z0-9 ]+$/;

  if (!trimmedName) {
    setNameError("Name cannot be empty.");
    return;
  }

  if (!nameRegex.test(trimmedName)) {
    setNameError("Name can contain only letters, numbers and spaces.");
    return;
  }

  try {
    if (user) {
      await updateProfile(user, {
        displayName: trimmedName,
      });

      setName(trimmedName);
      setEditingName(false);
      setNameError("");
    }
  } catch (error) {
    console.error("Error updating name:", error);
    setNameError("Failed to update name.");
  }
};

  const handleLogout = async ()=>{

      await signOut(auth);

      navigate("/login");

  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1 text-sm">Manage your account preferences and system configuration.</p>
      </div>
      <div className="bg-card rounded-xl border p-5">

  <div className="flex items-center gap-2 mb-4">
    <User className="w-5 h-5" />

    <h2 className="font-semibold">
      Profile
    </h2>
  </div>

  <div className="space-y-4">

    {/* Name */}
    <div>
      <label className="text-sm text-muted-foreground">
        Name
      </label>

      {editingName ? (
        <div className="mt-1">

          <input
            type="text"
            value={name}
            onChange={(e) => {
              const value = e.target.value;

              // Allow only letters, numbers and spaces
              if (/^[A-Za-z0-9 ]*$/.test(value)) {
                setName(value);
                setNameError("");
              }
            }}
            placeholder="Enter your name"
            className="w-full rounded-md border bg-background px-3 py-2 outline-none focus:ring-2 focus:ring-primary"
          />

          {nameError && (
            <p className="text-sm text-red-500 mt-1">
              {nameError}
            </p>
          )}

          <div className="flex gap-2 mt-3">

            <Button
              onClick={handleSaveName}
            >
              Save
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                setName(user?.displayName || "");
                setEditingName(false);
                setNameError("");
              }}
            >
              Cancel
            </Button>

          </div>

        </div>
      ) : (
        <div className="flex items-center justify-between mt-1">

          <p className="text-base">
            {name || "User"}
          </p>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setEditingName(true)}
          >
            Edit
          </Button>

        </div>
      )}
    </div>

    {/* Email */}
    <div>
      <p className="text-sm text-muted-foreground">
        Email
      </p>

      <p className="mt-1">
        {user?.email || "No email"}
      </p>
    </div>

  </div>

</div>
<div className="bg-card rounded-xl border p-5">

<div className="flex items-center gap-2 mb-4">

<Moon className="w-5 h-5"/>

<h2 className="font-semibold">

Appearance

</h2>

</div>

<div className="flex justify-between">

<span>Dark Mode</span>

<Button
variant="outline"
onClick={()=>setTheme(theme==="dark"?"light":"dark")}
>

{theme === "dark" ? (
  <>
    <Sun className="w-4 h-4 mr-2" />
    Light
  </>
) : (
  <>
    <Moon className="w-4 h-4 mr-2" />
    Dark
  </>
)}

</Button>

</div>

</div>
<div className="bg-card rounded-xl border p-5">

  <div className="flex items-center gap-2 mb-4">
    <Bell className="w-5 h-5" />
    <h2 className="font-semibold">Notifications</h2>
  </div>

  <div className="space-y-4">

    <label className="flex items-center gap-3 cursor-pointer">
      <input
        type="checkbox"
        checked={notifyAnalysis}
        onChange={() => setNotifyAnalysis(!notifyAnalysis)}
      />
      <span>Analysis Complete</span>
    </label>

    <label className="flex items-center gap-3 cursor-pointer">
      <input
        type="checkbox"
        checked={notifyCancer}
        onChange={() => setNotifyCancer(!notifyCancer)}
      />
      <span>Cancer Detection Alerts</span>
    </label>

    <label className="flex items-center gap-3 cursor-pointer">
      <input
        type="checkbox"
        checked={notifyQuality}
        onChange={() => setNotifyQuality(!notifyQuality)}
      />
      <span>Poor Image Quality Alerts</span>
    </label>

  </div>

</div>
<div className="bg-card rounded-xl border p-5">

<div className="flex items-center gap-2 mb-4">

<Info className="w-5 h-5"/>

<h2 className="font-semibold">

About

</h2>

</div>

<p>

<b>MammoAI v1.0</b>

</p>

<p>

AI Breast Cancer Detection System

</p>

<br/>

<p>

Developed By

</p>

<p>

Virti Ramesh</p>

<p>

Tanvi Mane

</p>

</div>
<div className="flex justify-end">

<Button

variant="destructive"

onClick={handleLogout}

>

Logout

</Button>

</div>

      
    </div>
  );
}
