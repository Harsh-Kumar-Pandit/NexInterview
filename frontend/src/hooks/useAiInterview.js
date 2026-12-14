import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { aiInterviewApi } from "../api/aiInterview";

export const useMyResume = (enabled = true) =>
  useQuery({
    queryKey: ["aiInterviewResume"],
    queryFn: aiInterviewApi.getResume,
    enabled,
  });

export const useAiWallet = (enabled = true) =>
  useQuery({
    queryKey: ["aiInterviewWallet"],
    queryFn: aiInterviewApi.getWallet,
    enabled,
  });

export const useAiEligibility = (enabled = true) =>
  useQuery({
    queryKey: ["aiInterviewEligibility"],
    queryFn: aiInterviewApi.getEligibility,
    enabled,
  });

export const useAiInterviewHistory = (enabled = true) =>
  useQuery({
    queryKey: ["aiInterviewHistory"],
    queryFn: aiInterviewApi.getHistory,
    enabled,
  });

export const useUploadResume = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: aiInterviewApi.uploadResume,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["aiInterviewResume"] });
      qc.invalidateQueries({ queryKey: ["aiInterviewHistory"] });
      toast.success("Resume uploaded and analyzed");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to analyze PDF resume");
    },
  });
};

export const useDeleteResume = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: aiInterviewApi.deleteResume,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["aiInterviewResume"] });
      qc.invalidateQueries({ queryKey: ["aiInterviewHistory"] });
      toast.success("Resume removed");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to delete resume");
    },
  });
};

export const useStartAiInterview = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: aiInterviewApi.startInterview,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["aiInterviewWallet"] });
      qc.invalidateQueries({ queryKey: ["aiInterviewEligibility"] });
      qc.invalidateQueries({ queryKey: ["aiInterviewHistory"] });
    },
  });
};

export const useSubmitAiAnswer = () =>
  useMutation({
    mutationFn: ({ id, payload }) => aiInterviewApi.submitAnswer(id, payload),
  });

export const useCompleteAiInterview = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: aiInterviewApi.completeInterview,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["aiInterviewWallet"] });
      qc.invalidateQueries({ queryKey: ["aiInterviewEligibility"] });
      qc.invalidateQueries({ queryKey: ["aiInterviewHistory"] });
    },
  });
};

export const useAbandonAiInterview = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: aiInterviewApi.abandonInterview,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["aiInterviewWallet"] });
      qc.invalidateQueries({ queryKey: ["aiInterviewEligibility"] });
      qc.invalidateQueries({ queryKey: ["aiInterviewHistory"] });
    },
  });
};
