import { useRef, useState } from "react";
import { javaAdjustStock, type JavaStock } from "@/apis/java/java-operations.api";

export function useJavaStockAdjustment(stock: JavaStock | null, onSaved: () => void, onClose: () => void) {
  const [quantity, setQuantity] = useState<number | null>(null);
  const [reason, setReason] = useState("RECEIPT");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const attempt = useRef({ fingerprint: "", key: "" });

  const save = async () => {
    if (!stock || pending.current || quantity === null) return;
    pending.current = true;
    setBusy(true);
    setError("");
    const fingerprint = JSON.stringify([stock.skuId, quantity, reason, reference.trim(), note.trim()]);
    try {
      if (attempt.current.fingerprint !== fingerprint) {
        attempt.current = { fingerprint, key: crypto.randomUUID() };
      }
      await javaAdjustStock(stock.skuId, quantity, reason, {
        reference: reference.trim(),
        note: note.trim(),
        idempotencyKey: attempt.current.key,
      });
      onSaved();
      onClose();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Không thể điều chỉnh tồn kho.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };

  return { quantity, setQuantity, reason, setReason, reference, setReference, note, setNote, error, busy, save };
}
