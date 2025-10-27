"use client"

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  orderBy
} from "firebase/firestore";
import { toast } from "react-hot-toast"; // 1. Import toast

// --- Helper Functions ---

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTodayDateString() {
  return formatDate(new Date());
}

function calculateStreak(completions) {
  if (!completions || completions.length === 0) return 0;

  const completionSet = new Set(completions);
  let streak = 0;
  let currentDate = new Date();

  while (true) {
    const dateString = formatDate(currentDate);
    if (completionSet.has(dateString)) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

// --- Dashboard Component ---

export default function Dashboard() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const [habitName, setHabitName] = useState("");
  const [habits, setHabits] = useState([]);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      const collRef = collection(db, "habits");
      const q = query(
        collRef,
        where("userId", "==", user.uid),
        orderBy("createdAt", "desc")
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const userHabits = [];
        snapshot.docs.forEach((doc) => {
          userHabits.push({
            id: doc.id,
            ...doc.data(),
          });
        });
        setHabits(userHabits);
      });

      return () => unsubscribe();
    }
  }, [user]);

  // --- CRUD Functions (with Toasts) ---

  const handleAddHabit = async (e) => {
    e.preventDefault();
    if (!user || habitName.trim() === "") return;

    const toastId = toast.loading("Adding habit..."); // 2. Add loading toast

    try {
      await addDoc(collection(db, "habits"), {
        name: habitName,
        userId: user.uid,
        createdAt: serverTimestamp(),
        completions: []
      });
      setHabitName("");
      toast.success("Habit added!", { id: toastId }); // 3. Add success toast
    } catch (error) {
      toast.error("Failed to add habit.", { id: toastId }); // 4. Add error toast
    }
  };

  const handleToggleCompletion = async (habitId, completions) => {
    if (!user) return;
    const today = getTodayDateString();
    const docRef = doc(db, "habits", habitId);

    try {
      if (completions?.includes(today)) {
        await updateDoc(docRef, { completions: arrayRemove(today) });
      } else {
        await updateDoc(docRef, { completions: arrayUnion(today) });
      }
      // No toast needed for toggle, the UI update is instant
    } catch (error) {
      toast.error("Failed to update habit status."); // Replaced alert
    }
  };

  const handleDeleteHabit = async (habitId) => {
    if (!user) return;
    
    // We'll use a toast promise for a compact pattern
    await toast.promise(
      deleteDoc(doc(db, "habits", habitId)),
      {
        loading: 'Deleting habit...',
        success: 'Habit deleted!',
        error: 'Failed to delete habit.',
      }
    );
  };
  
  // 5. Create a new handler for logout
  const handleLogout = async () => {
    const toastId = toast.loading("Logging out...");
    try {
      await logout();
      toast.success("Logged out successfully.", { id: toastId });
      // No router.push needed, the auth listener will handle it
    } catch (error) {
      toast.error("Failed to log out.", { id: toastId });
    }
  };

  // --- Render Logic ---

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-white to-gray-100 p-4">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-4 sm:p-6 md:p-8">
        
        <nav className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-200 pb-5 mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4 sm:mb-0">
            My Habits
          </h1>
          <button
            onClick={handleLogout} // 6. Update onClick
            className="w-full sm:w-auto bg-white hover:bg-gray-100 text-gray-700 font-medium py-2 px-4 border border-gray-300 rounded-lg shadow-sm transition-all duration-200"
          >
            Log Out
          </button>
        </nav>
        
        <section className="mb-8">
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-700 mb-4">Add a New Habit</h2>
          <form onSubmit={handleAddHabit} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={habitName}
              onChange={(e) => setHabitName(e.target.value)}
              placeholder="e.g., Meditate for 10 minutes"
              required
              className="flex-grow border border-gray-300 rounded-lg p-3 text-base sm:text-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200"
            />
            <button
              type="submit"
              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-5 rounded-lg transition-colors duration-200 shadow hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Add Habit
            </button>
          </form>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-700 mb-4">Your Habits</h2>
          <div className="space-y-4">
            {habits.length === 0 ? (
              <div className="text-center text-gray-500 bg-gray-100 border-2 border-dashed border-gray-300 p-8 rounded-lg">
                <p className="text-lg sm:text-xl">🌱 Start your journey. Add your first habit!</p>
              </div>
            ) : (
              habits.map((habit) => {
                const streak = calculateStreak(habit.completions);
                const isCompletedToday = habit.completions?.includes(getTodayDateString()) || false;
                
                return (
                  <div
                    key={habit.id}
                    className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3 sm:gap-4 shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
                  >
                    <input
                      type="checkbox"
                      checked={isCompletedToday}
                      onChange={() => handleToggleCompletion(habit.id, habit.completions)}
                      id={`habit-${habit.id}`}
                      className="h-6 w-6 sm:h-7 sm:w-7 text-blue-600 border-gray-300 rounded-md focus:ring-blue-500 cursor-pointer flex-shrink-0"
                    />
                    <div className="flex-grow">
                      <label
                        htmlFor={`habit-${habit.id}`}
                        className="text-lg sm:text-xl font-medium text-gray-800 cursor-pointer break-words"
                      >
                        {habit.name}
                      </label>
                      {streak > 0 && (
                        <p className={`text-base font-semibold text-yellow-600 ${isCompletedToday ? 'animate-pulse' : ''}`}>
                          🔥 {streak} day streak!
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleDeleteHabit(habit.id)}
                      className="ml-auto bg-transparent hover:bg-red-100 text-gray-400 hover:text-red-600 rounded-full h-9 w-9 sm:h-10 sm:w-10 flex items-center justify-center transition-colors duration-200 flex-shrink-0"
                      aria-label="Delete habit"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5 sm:w-6 sm:h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12.54 0c-.27.041-.533.09-.79.14l-3.194 0m0 0H2.25L3.337 4.381c.16-.621.571-1.12 1.144-1.34L7.5 1.5l.613.215c.219.076.433.16.646.257m0 0a48.636 48.636 0 01-3.44.312M14.74 9l-.346 9m-4.788 0L9.26 9" />
                      </svg>
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </main>
  );
}