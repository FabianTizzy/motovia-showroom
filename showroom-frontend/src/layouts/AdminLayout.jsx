import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import "./AdminLayout.css";

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  return (
    <div className="admin-layout">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <main className="admin-main">
        <Navbar onMenu={() => setOpen(true)} />
        <div className="admin-content"><Outlet /></div>
      </main>
    </div>
  );
}
