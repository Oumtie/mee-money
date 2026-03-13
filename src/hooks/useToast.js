import { useState, useCallback } from "react";

export function useToast() {
  const [toast, setToast] = useState({
    visible: false,
    kind: "info",
    msg: "",
    icon: "",
  });

  const show = useCallback((kind, msg, icon = "ℹ️") => {
    setToast({ visible: true, kind, msg, icon });
    setTimeout(() => setToast((p) => ({ ...p, visible: false })), 2800);
  }, []);

  return [toast, show];
}
