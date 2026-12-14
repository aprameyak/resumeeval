"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { resumesApi } from "@/lib/api";
import { toast } from "sonner";

/**
 * Uploads a resume and tracks upload progress.
 *
 * @returns upload sends the selected file and resolves when the request finishes.
 * @returns isUploading is true while the upload request is in flight.
 * @returns progress is the upload percentage from 0 to 100.
 * @returns reset clears the mutation state and sets progress back to 0.
 */
export function useUpload() {
  const [progress, setProgress] = useState(0);
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: (file: File) =>
      resumesApi.upload(file, (pct) => setProgress(pct)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["resumes"] });
      qc.invalidateQueries({ queryKey: ["evaluations"] });
      toast.success("Resume uploaded — evaluation started!");
      setProgress(0);
    },
    onError: (error: unknown) => {
      const msg = (error as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Upload failed";
      toast.error(msg);
      setProgress(0);
    },
  });

  return {
    upload: mutation.mutateAsync,
    isUploading: mutation.isPending,
    progress,
    reset: () => {
      mutation.reset();
      setProgress(0);
    },
  };
}
