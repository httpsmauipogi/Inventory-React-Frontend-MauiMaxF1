import React from "react";
import { useLocation } from "react-router-dom";
import { Bell, Search, User, Sun, Moon, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export const Navbar = () => {
  const location = useLocation();
  const [dark, setDark] = useLocalStorage("inv-dark", false);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark");
  };

  return (
    <header className="sticky top-0 z-30 flex h-12 items-center justify-between gap-4 border-b border-gray-200 bg-white px-4 shadow-sm">
      <div className="flex items-center gap-4">
        {location.pathname !== "/dashboard" && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.history.back()}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        )}
      </div>
      <div className="flex-1 max-w-2xl hidden md:flex">
        <div className="relative w-full">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
          <Input placeholder="Search inventory..." className="pl-10 h-9" />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-md text-gray-600 hover:bg-gray-100"
          title="Toggle theme"
        >
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <Button variant="outline" size="sm">
          <User className="h-4 w-4 mr-2" />
          Admin
        </Button>
        <button className="p-2 text-gray-400 hover:text-gray-600">
          <Bell className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
};

function useLocalStorage(key: string, initial: boolean) {
  const [value, setValue] = React.useState<boolean>(initial);
  React.useEffect(() => {
    const v = localStorage.getItem(key);
    if (v !== null) setValue(v === "true");
  }, [key]);
  React.useEffect(() => {
    localStorage.setItem(key, String(value));
  }, [key, value]);
  return [value, setValue] as [
    boolean,
    React.Dispatch<React.SetStateAction<boolean>>,
  ];
}
