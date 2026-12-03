import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { sampleHistory, type ShareFile, type TransferRecord } from "@/lib/sharing";

type ShareState = {
  files: ShareFile[];
  setFiles: React.Dispatch<React.SetStateAction<ShareFile[]>>;
  history: TransferRecord[];
  addHistory: (files: ShareFile[], status: "completed" | "cancelled") => void;
  code: string;
  newCode: () => void;
  direction: "sent" | "received";
  setDirection: (value: "sent" | "received") => void;
  theme: "light" | "dark";
  setTheme: (value: "light" | "dark") => void;
  profile: { name: string; device: string };
  setProfile: (value: { name: string; device: string }) => void;
};
const ShareContext = createContext<ShareState | null>(null);
export function ShareProvider({ children }: { children: ReactNode }) {
  const [files, setFiles] = useState<ShareFile[]>([]);
  const [history, setHistory] = useState(sampleHistory);
  const [code, setCode] = useState("LD8K2X");
  const [direction, setDirection] = useState<"sent" | "received">("sent");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [profile, setProfile] = useState({ name: "Alex Morgan", device: "Alex’s laptop" });
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);
  const addHistory = (items: ShareFile[], status: "completed" | "cancelled") => {
    const date = new Date().toISOString();
    setHistory((previous) => [
      ...items.map((file) => ({
        ...file,
        id: `${file.id}-${Date.now()}`,
        direction,
        device: direction === "sent" ? "Demo receiver" : "Demo sender",
        date,
        status,
      })),
      ...previous,
    ]);
  };
  const newCode = () => {
    const random = new Uint32Array(1);
    crypto.getRandomValues(random);
    setCode((random[0] ?? 0).toString(36).toUpperCase().padStart(6, "0").slice(-6));
  };
  return (
    <ShareContext.Provider
      value={{
        files,
        setFiles,
        history,
        addHistory,
        code,
        newCode,
        direction,
        setDirection,
        theme,
        setTheme,
        profile,
        setProfile,
      }}
    >
      {children}
    </ShareContext.Provider>
  );
}
export function useShare() {
  const context = useContext(ShareContext);
  if (!context) throw new Error("Sharing context is missing");
  return context;
}
