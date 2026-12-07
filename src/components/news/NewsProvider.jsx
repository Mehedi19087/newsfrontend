import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getNewsDataset } from "@/lib/news.js";

const initialState = {
  categories: [],
  articles: [],
  dateLabel: new Date().toLocaleDateString("bn-BD", {
    timeZone: "Asia/Dhaka",
    dateStyle: "full",
  }),
  error: false,
  loading: true,
  refresh: () => {},
};

const NewsContext = createContext(initialState);

export const useNews = () => useContext(NewsContext);

export default function NewsProvider({ children }) {
  const [state, setState] = useState(initialState);

  const load = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true }));
    const dataset = await getNewsDataset();
    setState({
      ...dataset,
      loading: false,
      refresh: load,
    });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <NewsContext.Provider value={{ ...state, refresh: load }}>
      {children}
    </NewsContext.Provider>
  );
}
