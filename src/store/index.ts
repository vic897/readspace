import { create } from "zustand";
import { persist } from "zustand/middleware";
import { BookItem } from "@/lib/bookUtils";

export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string;
  savedBooks: string[];
  joinedCommunities: string[];
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setUser: (user: User, token: string) => void;
  logout: () => void;
  updateSavedBooks: (bookIds: string[]) => void;
  updateJoinedCommunities: (communityIds: string[]) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      setUser: (user, token) =>
        set({ user, token, isAuthenticated: true }),

      logout: () =>
        set({ user: null, token: null, isAuthenticated: false }),

      updateSavedBooks: (bookIds) =>
        set((state) => ({
          user: state.user ? { ...state.user, savedBooks: bookIds } : null,
        })),

      updateJoinedCommunities: (communityIds) =>
        set((state) => ({
          user: state.user
            ? { ...state.user, joinedCommunities: communityIds }
            : null,
        })),
    }),
    { name: "drp-auth" }
  )
);

// ---- Book Store ----
interface BookState {
  savedBooks: BookItem[];
  setSavedBooks: (books: BookItem[]) => void;
  addBook: (book: BookItem) => void;
  removeBook: (id: string) => void;
}

export const useBookStore = create<BookState>()(
  persist(
    (set) => ({
      savedBooks: [],
      setSavedBooks: (books) => set({ savedBooks: books }),
      addBook: (book) =>
        set((state) => ({
          savedBooks: state.savedBooks.some((b) => b.id === book.id)
            ? state.savedBooks
            : [...state.savedBooks, book],
        })),
      removeBook: (id) =>
        set((state) => ({
          savedBooks: state.savedBooks.filter((b) => b.id !== id),
        })),
    }),
    { name: "drp-books" }
  )
);

// ---- Chat Message Store ----
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  addMessage: (msg: ChatMessage) => void;
  setLoading: (loading: boolean) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isLoading: false,
  addMessage: (msg) =>
    set((state) => ({ messages: [...state.messages, msg] })),
  setLoading: (loading) => set({ isLoading: loading }),
  clearMessages: () => set({ messages: [] }),
}));
