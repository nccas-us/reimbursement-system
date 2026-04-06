"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Banknote } from "lucide-react";

export function PayButton({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handlePay() {
    setIsLoading(true);
    const res = await fetch(`/api/requests/${requestId}/pay`, {
      method: "POST",
    });
    setIsLoading(false);
    if (res.ok) {
      router.refresh();
    }
  }

  return (
    <Button size="sm" onClick={handlePay} disabled={isLoading} className="gap-1.5">
      <Banknote className="h-3.5 w-3.5" />
      {isLoading ? "Processing..." : "Mark Paid"}
    </Button>
  );
}
