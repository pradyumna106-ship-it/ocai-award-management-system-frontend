import { useCallback, useEffect, useState } from "react";
import { awardService } from "../services/api.js";
import { unwrap } from "../utils/common.js";

export function useAwards() {
  const [awards, setAwards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchAwards = useCallback(async () => {
    try {
      const list = unwrap(await awardService.list(), "awards");
      return { list: Array.isArray(list) ? list : [], failed: false };
    } catch {
      return { list: null, failed: true };
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const result = await fetchAwards();
      if (!active) return;
      if (result.failed) {
        setError(true);
      } else {
        setAwards(result.list);
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [fetchAwards]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(false);
    const result = await fetchAwards();
    if (result.failed) {
      setError(true);
    } else {
      setAwards(result.list);
    }
    setLoading(false);
  }, [fetchAwards]);

  return { awards, loading, error, reload };
}
