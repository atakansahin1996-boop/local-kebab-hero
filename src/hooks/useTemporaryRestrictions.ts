import { useEffect, useState } from "react";
import { getTemporaryClosure, getTemporaryOrderNotice, isProductTemporarilyHidden } from "@/lib/temporaryRestrictions";

export const useTemporaryRestrictions = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(interval);
  }, []);
  return {
    closure: getTemporaryClosure(now),
    orderNotice: getTemporaryOrderNotice(now),
    isHidden: (productName: string) => isProductTemporarilyHidden(productName, now),
  };
};