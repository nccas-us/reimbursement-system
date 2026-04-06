"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Banknote } from "lucide-react";

export function PayAction({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handlePay() {
    setIsLoading(true);
    setError("");
    const res = await fetch(`/api/requests/${requestId}/pay`, {
      method: "POST",
    });
    setIsLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Failed to mark as paid");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <Button onClick={handlePay} disabled={isLoading} className="gap-2">
        <Banknote className="h-4 w-4" />
        {isLoading ? "Processing..." : "Mark as Paid"}
      </Button>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
