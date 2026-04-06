"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CheckCircle2, XCircle } from "lucide-react";

export function ApprovalActions({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [comment, setComment] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleApprove() {
    setIsLoading(true);
    setError("");
    const res = await fetch(`/api/requests/${requestId}/approve`, {
      method: "POST",
    });
    setIsLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Failed to approve");
      return;
    }
    router.refresh();
  }

  async function handleReject() {
    if (!comment.trim()) {
      setError("A comment is required when rejecting");
      return;
    }
    setIsLoading(true);
    setError("");
    const res = await fetch(`/api/requests/${requestId}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ comment: comment.trim() }),
    });
    setIsLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Failed to reject");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <Button onClick={handleApprove} disabled={isLoading} className="gap-2">
          <CheckCircle2 className="h-4 w-4" />
          Approve
        </Button>
        <Button
          variant="destructive"
          onClick={() => setShowRejectForm(!showRejectForm)}
          disabled={isLoading}
          className="gap-2"
        >
          <XCircle className="h-4 w-4" />
          Reject
        </Button>
      </div>

      {showRejectForm && (
        <div className="space-y-3 p-4 border rounded-md bg-muted/30">
          <div className="space-y-2">
            <Label htmlFor="reject-comment">Reason for rejection</Label>
            <Textarea
              id="reject-comment"
              placeholder="Explain why this request is being rejected..."
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>
          <Button
            variant="destructive"
            onClick={handleReject}
            disabled={isLoading || !comment.trim()}
          >
            {isLoading ? "Rejecting..." : "Confirm Rejection"}
          </Button>
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
