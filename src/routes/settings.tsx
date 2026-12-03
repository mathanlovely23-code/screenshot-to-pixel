import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Sun,
  Moon,
  Save,
  ShieldCheck,
  HardDrive,
  LockKeyhole,
  UserRound,
  Monitor,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading, Brand } from "@/components/sharing/app-shell";
import { StoragePanel } from "@/components/sharing/storage-panel";
import { useShare } from "@/components/sharing/share-context";
import { pageHead } from "@/lib/sharing";
import { toast } from "sonner";
export const Route = createFileRoute("/settings")({
  head: () =>
    pageHead(
      "Settings",
      "Manage your Linkdrop profile, device name, appearance and privacy preferences.",
    ),
  component: SettingsPage,
});
function SettingsPage() {
  const { profile, setProfile, theme, setTheme } = useShare();
  const [name, setName] = useState(profile.name);
  const [device, setDevice] = useState(profile.device);
  const [error, setError] = useState("");
  const save = () => {
    if (!name.trim() || !device.trim()) {
      setError("Please enter your name and device name.");
      return;
    }
    setProfile({ name: name.trim(), device: device.trim() });
    setError("");
    toast.success("Profile updated for this session");
  };
  return (
    <div className="page-enter">
      <PageHeading title="Settings" description="Make this workspace feel like yours." />
      <div className="settings-grid">
        <div>
          <section className="settings-section">
            <h2>Your profile</h2>
            <p>The name other devices will see.</p>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                save();
              }}
            >
              <div className="profile-form">
                <div>
                  <label htmlFor="profile-name" className="field-label">
                    Full name
                  </label>
                  <input
                    className="text-input"
                    id="profile-name"
                    value={name}
                    maxLength={60}
                    onChange={(event) => setName(event.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="device-name" className="field-label">
                    Device name
                  </label>
                  <input
                    className="text-input"
                    id="device-name"
                    value={device}
                    maxLength={60}
                    onChange={(event) => setDevice(event.target.value)}
                  />
                </div>
              </div>
              {error && (
                <p className="input-error" role="alert">
                  {error}
                </p>
              )}
              <Button type="submit" size="sm">
                <Save size={14} />
                Save changes
              </Button>
            </form>
          </section>
          <section className="settings-section">
            <h2>Appearance</h2>
            <p>A fresh look, day or night.</p>
            <div className="setting-row">
              <div>
                <h3>Workspace theme</h3>
                <p>Choose the appearance that works for you.</p>
              </div>
              <div className="segmented">
                <Button
                  variant="ghost"
                  size="sm"
                  className={theme === "light" ? "selected" : ""}
                  aria-pressed={theme === "light"}
                  onClick={() => setTheme("light")}
                >
                  <Sun size={14} />
                  Light
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className={theme === "dark" ? "selected" : ""}
                  aria-pressed={theme === "dark"}
                  onClick={() => setTheme("dark")}
                >
                  <Moon size={14} />
                  Dark
                </Button>
              </div>
            </div>
          </section>
          <section className="settings-section">
            <h2>Privacy & security</h2>
            <div className="privacy-item">
              <ShieldCheck size={19} />
              <div>
                <h3>Your files stay on your device</h3>
                <p>No selected files are uploaded or sent to a server in this demonstration.</p>
              </div>
            </div>
            <div className="privacy-item">
              <LockKeyhole size={19} />
              <div>
                <h3>You’re in control</h3>
                <p>
                  Accept or reject an incoming demo transfer. Connection codes are used only for the
                  current session.
                </p>
              </div>
            </div>
            <div className="privacy-item">
              <Monitor size={19} />
              <div>
                <h3>Frontend demonstration</h3>
                <p>
                  Peer-to-peer networking, encrypted file delivery, and real storage measurement are
                  not connected. Transfer activity and storage are sample data.
                </p>
              </div>
            </div>
          </section>
        </div>
        <aside>
          <StoragePanel compact />
          <section className="about-app">
            <Brand />
            <p>
              QR-Based Secure Multi-File Sharing Application
              <br />
              Version 1.0.0 · College project
              <br />
              <br />
              Designed for nearby devices.
              <br />
              Built around a simple connection.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
