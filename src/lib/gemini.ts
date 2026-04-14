export interface GenerationResult {
  jobDescription: string;
  interviewGuide: string;
}

export async function generateRecruitmentMaterials(rawNotes: string): Promise<GenerationResult> {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ rawNotes }),
  });

  const payload = (await response.json().catch(() => null)) as
    | { jobDescription?: string; interviewGuide?: string; error?: string }
    | null;

  if (!response.ok) {
    throw new Error(payload?.error || "Failed to generate recruitment materials.");
  }

  return {
    jobDescription: payload?.jobDescription || "Failed to generate job description.",
    interviewGuide: payload?.interviewGuide || "Failed to generate interview guide.",
  };
}
