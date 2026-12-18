import { useEffect, useState } from "react";
import axiosInstance from "../../services/axiosConfig";

export default function usePublicList(endpoint) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    axiosInstance
      .get(endpoint)
      .then((res) => {
        if (cancelled) return;
        const data = res.data?.data ?? res.data;
        setItems(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) setError("Impossible de charger les données pour le moment.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [endpoint]);

  return { items, loading, error };
}