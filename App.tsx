import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Heart,
  Sparkles,
  Mail,
  ArrowLeft,
  Send,
  Lock,
  Unlock,
  Trash2,
} from "lucide-react";
import { Toaster, toast } from "sonner";
import plaidBg from "figma:asset/e10c02cc626b9f6357a103a98724222c626c216e.png";
import { projectId, publicAnonKey } from "./utils/supabase/info";

const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-3a34bcbc`;

// --- Types ---
type View = "home" | "how-we-met" | "love-story" | "admin";

interface Story {
  id: string;
  names: string;
  message: string;
  type: "how-we-met" | "love-story";
  date: string;
}

// --- Utils ---
const REVEAL_DATE = new Date("2026-02-13T00:00:00");

const isContentVisible = () => {
  return new Date() >= REVEAL_DATE;
};

// --- Components ---

const FloatingDoodles = () => {
  const [doodles, setDoodles] = useState<any[]>([]);

  useEffect(() => {
    setDoodles(
      Array.from({ length: 15 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 20 + 10,
        delay: Math.random() * 5,
        duration: Math.random() * 10 + 10,
        type: Math.random() > 0.5 ? "heart" : "star",
      })),
    );
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {doodles.map((doodle) => (
        <motion.div
          key={doodle.id}
          className="absolute text-rose-200/60"
          style={{
            left: `${doodle.x}%`,
            top: `${doodle.y}%`,
          }}
          animate={{
            y: [0, -50, 0],
            opacity: [0.3, 0.8, 0.3],
            rotate: [0, 360],
          }}
          transition={{
            duration: doodle.duration,
            repeat: Infinity,
            delay: doodle.delay,
            ease: "easeInOut",
          }}
        >
          {doodle.type === "heart" ? (
            <Heart size={doodle.size} fill="currentColor" />
          ) : (
            <Sparkles size={doodle.size} />
          )}
        </motion.div>
      ))}
    </div>
  );
};

const Header = ({
  onAdminClick,
  isAdmin,
}: {
  onAdminClick: () => void;
  isAdmin: boolean;
}) => (
  <header className="fixed top-0 left-0 w-full p-6 z-20 flex justify-between items-center pointer-events-none">
    <div className="flex-1" /> {/* Spacer */}
    <div className="bg-white/60 backdrop-blur-md px-6 py-2 rounded-full border border-white/50 shadow-sm pointer-events-auto">
      <h1 className="font-handwriting text-2xl text-rose-800">
        Love you more &lt;3{" "}
      </h1>
    </div>
    <div className="flex-1 flex justify-end pointer-events-auto">
      <button
        onClick={onAdminClick}
        className="p-2 text-rose-800 hover:text-rose-500 transition-colors rounded-full hover:bg-white/50"
        title={isAdmin ? "Logout Admin" : "Admin Login"}
      >
        {isAdmin ? <Unlock size={18} /> : <Lock size={18} />}
      </button>
    </div>
  </header>
);

const AdminLoginModal = ({
  isOpen,
  onClose,
  onLogin,
}: {
  isOpen: boolean;
  onClose: () => void;
  onLogin: () => void;
}) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "nanuandkashu") {
      onLogin();
      onClose();
      setPassword("");
      setError(false);
      toast.success("Welcome back, Admin! 💕");
    } else {
      setError(true);
      toast.error("Wrong password!");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white p-8 rounded-3xl shadow-2xl max-w-sm w-full border border-rose-100"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-handwriting text-2xl text-rose-900">
            Admin Access
          </h3>
          <button
            onClick={onClose}
            className="text-rose-400 hover:text-rose-600"
          >
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-rose-400 uppercase tracking-wider mb-1">
              Password
            </label>
            <input
              type="password"
              autoFocus
              className="w-full bg-rose-50 border border-rose-200 rounded-xl px-4 py-2 text-rose-900 focus:outline-none focus:ring-2 focus:ring-rose-300"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter secret code..."
            />
          </div>
          <button
            type="submit"
            className="w-full bg-rose-400 text-white py-2 rounded-xl font-medium hover:bg-rose-500 transition-colors"
          >
            Unlock Database
          </button>
          {error && (
            <p className="text-xs text-red-400 text-center"></p>
          )}
        </form>
      </motion.div>
    </div>
  );
};

const StoryCard = ({
  story,
  isAdmin,
  onDelete,
}: {
  story: Story;
  isAdmin: boolean;
  onDelete: (id: string) => void;
}) => (
  <motion.div
    layout
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.9 }}
    className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl border border-white shadow-sm hover:shadow-md transition-shadow relative group"
  >
    {isAdmin && (
      <button
        onClick={() => onDelete(story.id)}
        className="absolute top-2 right-2 p-2 bg-white text-rose-300 hover:text-red-500 hover:bg-red-50 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-all z-10"
        title="Delete Story"
      >
        <Trash2 size={16} />
      </button>
    )}

    <div className="flex justify-between items-start mb-3">
      <div className="flex items-center gap-2">
        {story.type === "how-we-met" ? (
          <Sparkles size={14} className="text-rose-400" />
        ) : (
          <Heart size={14} className="text-rose-400" />
        )}
        <span className="text-xs font-bold text-rose-300 uppercase tracking-wider">
          {story.type === "how-we-met"
            ? "The Spark"
            : "The Story"}
        </span>
      </div>
      <span className="text-xs text-rose-300">
        {new Date(story.date).toLocaleDateString()}
      </span>
    </div>

    <h4 className="font-handwriting text-xl text-rose-800 mb-2 pr-8">
      {story.names}
    </h4>

    <div className="relative overflow-hidden rounded-lg bg-white/50 p-3">
      <p
        className={`text-rose-900/80 text-sm leading-relaxed ${!isAdmin ? "blur-sm select-none" : ""}`}
      >
        {story.message}
      </p>

      {!isAdmin && (
        <div className="absolute inset-0 flex items-center justify-center bg-rose-50/10">
          <Lock
            className="text-rose-300 opacity-50"
            size={20}
          />
        </div>
      )}
    </div>
    {!isAdmin && (
      <p className="text-[10px] text-center text-rose-400 mt-2 italic">
        Content hidden until Feb 13, 2026
      </p>
    )}
  </motion.div>
);

const Home = ({
  onViewChange,
  stories,
  isAdmin,
  onDelete,
  loading,
}: {
  onViewChange: (view: View) => void;
  stories: Story[];
  isAdmin: boolean;
  onDelete: (id: string) => void;
  loading: boolean;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex flex-col items-center min-h-screen relative z-10 w-full pt-24 pb-12 px-6"
    >
      <div className="text-center max-w-md mx-auto space-y-4 mb-12 bg-white/60 backdrop-blur-md p-8 rounded-3xl border border-white shadow-lg">
        <span className="inline-block px-3 py-1 bg-rose-100 text-rose-600 rounded-full text-xs font-bold tracking-widest uppercase">
          Est. Forever
        </span>
        <h2 className="text-4xl md:text-5xl font-handwriting text-rose-900 leading-tight">
          Collecting moments, <br /> one memory at a time.
        </h2>
        <p className="text-rose-800/90 font-sans font-medium">
          Write your valentine <br /> It just needs some honest
          words.
        </p>
      </div>

      <div className="w-full max-w-lg flex flex-col items-center justify-center gap-6 mb-8">
        <div className="w-full grid grid-cols-1 gap-4">
          <motion.button
            whileHover={{ scale: 1.03, rotate: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onViewChange("how-we-met")}
            className="group relative h-24 w-full rounded-2xl overflow-hidden shadow-md border-2 border-white transition-all bg-white/80 hover:bg-white flex items-center px-8"
          >
            <div className="flex items-center gap-6">
              <div className="bg-rose-100 p-3 rounded-full text-rose-500 shadow-sm">
                <Sparkles size={24} />
              </div>
              <div className="text-left">
                <span className="block text-xs font-bold text-rose-400 uppercase tracking-widest mb-1">
                  Chapter 1
                </span>
                <span className="block text-2xl font-handwriting text-rose-900">
                  How We Met
                </span>
              </div>
            </div>
            <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-rose-100/20 to-transparent pointer-events-none" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.03, rotate: 1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onViewChange("love-story")}
            className="group relative h-24 w-full rounded-2xl overflow-hidden shadow-md border-2 border-white transition-all bg-white/80 hover:bg-white flex items-center px-8"
          >
            <div className="flex items-center gap-6">
              <div className="bg-rose-100 p-3 rounded-full text-rose-500 shadow-sm">
                <Heart size={24} />
              </div>
              <div className="text-left">
                <span className="block text-xs font-bold text-rose-400 uppercase tracking-widest mb-1">
                  Chapter forever
                </span>
                <span className="block text-2xl font-handwriting text-rose-900">
                  Our Love Story
                </span>
              </div>
            </div>
            <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-rose-100/20 to-transparent pointer-events-none" />
          </motion.button>
        </div>
      </div>

      <div className="mb-12">
        <motion.a
          href="https://forms.gle/JDdndoEYk5AENpp68" // Placeholder
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 px-6 py-3 bg-white text-rose-600 rounded-full shadow-lg shadow-rose-900/10 border border-rose-100 font-medium text-sm hover:bg-rose-50 transition-colors"
        >
          <Mail size={16} />
          Send a Secret Love Letter
        </motion.a>
      </div>

      {/* Blog/Stories Feed Section */}
      <div className="w-full max-w-2xl">
        <div className="bg-white/50 backdrop-blur-md p-6 rounded-3xl border border-white/60 shadow-xl">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-px bg-rose-300/50 flex-1" />
            <h3 className="text-rose-600 font-handwriting text-2xl">
              {stories.length > 0
                ? "Latest Whispers"
                : "Waiting for whispers..."}
            </h3>
            <div className="h-px bg-rose-300/50 flex-1" />
          </div>

          {loading ? (
            <div className="text-center p-8 bg-white/40 rounded-3xl border border-white/60">
              <p className="text-rose-500 italic animate-pulse">
                Listening for whispers... ☁️
              </p>
            </div>
          ) : stories.length === 0 ? (
            <div className="text-center p-8 bg-white/40 rounded-3xl border border-white/60">
              <p className="text-rose-500 italic">
                No stories have been written yet. Be the first!
                ✨
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AnimatePresence>
                {stories.map((story) => (
                  <StoryCard
                    key={story.id}
                    story={story}
                    isAdmin={isAdmin}
                    onDelete={onDelete}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const StoryPage = ({
  view,
  onBack,
  onSave,
}: {
  view: "how-we-met" | "love-story";
  onBack: () => void;
  onSave: (s: Story) => void;
}) => {
  const [names, setNames] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const newStory: Story = {
      id: crypto.randomUUID(),
      names: names || "Anonymous",
      message,
      type: view,
      date: new Date().toISOString(),
    };

    onSave(newStory);
    setMessage("");
    setNames("");
    toast.success("Message wrapped with love! 💌");
    setTimeout(onBack, 1500); // Auto navigate back after showing success
  };

  const title =
    view === "how-we-met" ? "How We Met" : "Our Love Story";
  const placeholder =
    view === "how-we-met"
      ? "It was a sunny Tuesday when..."
      : "Every day with you feels like...";

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="min-h-screen p-6 pt-24 pb-20 relative z-10 flex flex-col items-center"
    >
      <div className="w-full max-w-2xl">
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-rose-800 hover:text-rose-950 transition-colors font-medium text-sm bg-white/70 px-4 py-2 rounded-full shadow-sm"
        >
          <ArrowLeft size={16} /> Back to Home
        </button>

        <div className="bg-white/90 backdrop-blur-md p-8 rounded-3xl shadow-xl shadow-rose-900/10 border border-white">
          <h2 className="text-3xl font-handwriting text-rose-900 mb-6 flex items-center gap-3">
            {view === "how-we-met" ? (
              <Sparkles className="text-rose-400" />
            ) : (
              <Heart className="text-rose-400" />
            )}
            {title}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-rose-700 mb-1 ml-1">
                Couple's Name (Optional)
              </label>
              <input
                type="text"
                value={names}
                onChange={(e) => setNames(e.target.value)}
                placeholder="e.g., Romeo & Juliet"
                className="w-full px-4 py-3 rounded-2xl bg-rose-50/50 border border-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-200 transition-all text-rose-900 placeholder:text-rose-300"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-rose-700 mb-1 ml-1">
                Your Story
              </label>
              <textarea
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={placeholder}
                rows={4}
                className="w-full px-4 py-3 rounded-2xl bg-rose-50/50 border border-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-200 transition-all text-rose-900 placeholder:text-rose-300 resize-none"
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              className="w-full py-3 bg-rose-400 hover:bg-rose-500 text-white rounded-xl font-medium shadow-md shadow-rose-200 flex items-center justify-center gap-2 transition-colors"
            >
              <Send size={18} />
              Save to Memory
            </motion.button>
          </form>
        </div>
      </div>
    </motion.div>
  );
};

export default function App() {
  const [view, setView] = useState<View>("home");
  const [stories, setStories] = useState<Story[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/stories`, {
      headers: { Authorization: `Bearer ${publicAnonKey}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const sorted = data.sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
          );
          setStories(sorted);
        }
      })
      .catch((err) => {
        console.error(err);
        toast.error("Failed to load stories");
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (story: Story) => {
    setStories([story, ...stories]);

    try {
      const res = await fetch(`${API_URL}/stories`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify(story),
      });
      if (!res.ok) throw new Error("Failed to save");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save story to cloud");
    }
  };

  const handleDelete = async (id: string) => {
    setStories(stories.filter((story) => story.id !== id));
    toast.success("Story deleted from the archives");

    try {
      const res = await fetch(`${API_URL}/stories/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${publicAnonKey}`,
        },
      });
      if (!res.ok) throw new Error("Failed to delete");
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete story from cloud");
    }
  };

  const handleAdminClick = () => {
    if (isAdmin) {
      setIsAdmin(false);
      toast.info("Logged out of Admin mode");
    } else {
      setShowAdminModal(true);
    }
  };

  return (
    <div className="min-h-screen font-sans selection:bg-rose-200 selection:text-rose-900 overflow-x-hidden relative bg-[#f9f5f0]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;500;600;700&family=Nunito:wght@300;400;600;700&display=swap');
        
        .font-handwriting {
          font-family: 'Dancing Script', cursive;
        }
        .font-sans {
          font-family: 'Nunito', sans-serif;
        }
      `}</style>

      {/* Background Image */}
      <div
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: `url(${plaidBg})`,
          backgroundSize: "300px", // Adjusted to show the pattern clearly without being too small or huge
          backgroundRepeat: "repeat",
        }}
      />

      {/* Optional faint overlay to help text legibility */}
      <div className="fixed inset-0 z-0 bg-white/20 pointer-events-none" />

      <Toaster position="top-center" theme="light" />
      <FloatingDoodles />

      <Header
        onAdminClick={handleAdminClick}
        isAdmin={isAdmin}
      />

      <AdminLoginModal
        isOpen={showAdminModal}
        onClose={() => setShowAdminModal(false)}
        onLogin={() => setIsAdmin(true)}
      />

      <AnimatePresence mode="wait">
        {view === "home" && (
          <Home
            key="home"
            onViewChange={setView}
            stories={stories}
            isAdmin={isAdmin}
            onDelete={handleDelete}
            loading={loading}
          />
        )}
        {(view === "how-we-met" || view === "love-story") && (
          <StoryPage
            key="story"
            view={view}
            onBack={() => setView("home")}
            onSave={handleSave}
          />
        )}
      </AnimatePresence>
    </div>
  );
}