import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { practiceApi } from "../api/practice";

export const useProblems = () =>
  useQuery({
    queryKey: ["dsaProblems"],
    queryFn: practiceApi.getProblems,
    staleTime: 5 * 60 * 1000,
  });

export const useProblem = (problemId, enabled = true) =>
  useQuery({
    queryKey: ["dsaProblem", problemId],
    queryFn: () => practiceApi.getProblem(problemId),
    enabled: Boolean(enabled && problemId),
    staleTime: 5 * 60 * 1000,
  });

export const useSubmitProblemSolution = (problemId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => practiceApi.submitProblemSolution(problemId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["practiceProgress"] });
      queryClient.invalidateQueries({ queryKey: ["problemHistory", problemId] });
    },
  });
};

export const useProgressSummary = (enabled = true) =>
  useQuery({
    queryKey: ["practiceProgress"],
    queryFn: practiceApi.getProgressSummary,
    enabled,
    staleTime: 15_000,
  });

export const useAllDrafts = (enabled = true) =>
  useQuery({
    queryKey: ["practiceDrafts"],
    queryFn: practiceApi.getAllDrafts,
    enabled,
    staleTime: 15_000,
  });

export const useProblemDraft = (problemId, language, enabled = true) =>
  useQuery({
    queryKey: ["practiceDraft", problemId, language],
    queryFn: () => practiceApi.getDraft(problemId, language),
    enabled: Boolean(enabled && problemId && language),
    staleTime: 5_000,
  });

export const useProblemNote = (problemId, enabled = true) =>
  useQuery({
    queryKey: ["problemNote", problemId],
    queryFn: () => practiceApi.getNote(problemId),
    enabled: Boolean(enabled && problemId),
    staleTime: 15_000,
  });

export const useSaveProblemNote = (problemId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (content) => practiceApi.saveNote(problemId, content),
    onSuccess: (data) => {
      queryClient.setQueryData(["problemNote", problemId], data);
      toast.success("Personal note saved");
    },
    onError: () => {
      toast.error("Failed to save note");
    },
  });
};

export const usePrepProgress = (categoryType, enabled = true) =>
  useQuery({
    queryKey: ["prepProgress", categoryType],
    queryFn: () => practiceApi.getPrepProgress(categoryType),
    enabled,
    staleTime: 15_000,
  });

export const useUpsertPrepAnswer = (categoryType) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ questionId, ...payload }) =>
      practiceApi.upsertPrepAnswer(categoryType, questionId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prepProgress", categoryType] });
      queryClient.invalidateQueries({ queryKey: ["practiceProgress"] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to save progress");
    },
  });
};

export const useProblemHistory = (problemId, enabled = true) =>
  useQuery({
    queryKey: ["problemHistory", problemId],
    queryFn: () => practiceApi.getProblemHistory(problemId),
    enabled: Boolean(enabled && problemId),
    staleTime: 10_000,
  });

export const useUserProfile = (enabled = true) =>
  useQuery({
    queryKey: ["userProfile"],
    queryFn: practiceApi.getUserProfile,
    enabled,
    staleTime: 30_000,
  });

export const useUpdatePreferences = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: practiceApi.updatePreferences,
    onSuccess: (data) => {
      queryClient.setQueryData(["userProfile"], (old) =>
        old ? { ...old, user: { ...old.user, preferences: data.preferences } } : old
      );
      toast.success("Preferences saved");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to update preferences");
    },
  });
};

export const useToggleBookmark = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: practiceApi.toggleBookmark,
    onSuccess: (data) => {
      queryClient.setQueryData(["practiceProgress"], (old) =>
        old ? { ...old, bookmarks: data.bookmarks } : old
      );
      queryClient.setQueryData(["userProfile"], (old) =>
        old ? { ...old, user: { ...old.user, bookmarks: data.bookmarks } } : old
      );
      toast.success(data.bookmarked ? "Added to bookmarks" : "Removed bookmark");
    },
    onError: () => {
      toast.error("Could not update bookmark");
    },
  });
};
