import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { sessionApi } from "../api/sessions";

export const useCreateSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["createSession"],
    mutationFn: sessionApi.createSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activeSessions"] });
      queryClient.invalidateQueries({ queryKey: ["mySessions"] });
      toast.success("Interview session created");
    },
    onError: (error) =>
      toast.error(error.response?.data?.message || "Failed to create session"),
  });
};

export const useActiveSessions = () =>
  useQuery({
    queryKey: ["activeSessions"],
    queryFn: sessionApi.getActiveSessions,
    refetchInterval: 15_000,
  });

export const useMySessions = () =>
  useQuery({
    queryKey: ["mySessions"],
    queryFn: sessionApi.getMySessions,
  });

export const useMyRecentSessions = () =>
  useQuery({
    queryKey: ["myRecentSessions"],
    queryFn: sessionApi.getMyRecentSessions,
  });

export const useMyInvitations = (enabled = true) =>
  useQuery({
    queryKey: ["myInvitations"],
    queryFn: sessionApi.getMyInvitations,
    enabled,
    refetchInterval: 20_000,
  });

export const useAcceptInvitation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sessionApi.acceptInvitation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myInvitations"] });
      queryClient.invalidateQueries({ queryKey: ["mySessions"] });
      toast.success("Invitation accepted");
    },
    onError: (error) =>
      toast.error(error.response?.data?.message || "Could not accept invitation"),
  });
};

export const useRejectInvitation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sessionApi.rejectInvitation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myInvitations"] });
      toast.success("Invitation declined");
    },
    onError: (error) =>
      toast.error(error.response?.data?.message || "Could not decline invitation"),
  });
};

export const useSessionById = (id, inviteCode = "") =>
  useQuery({
    queryKey: ["session", id, inviteCode],
    queryFn: () => sessionApi.getSessionById(id, inviteCode),
    enabled: Boolean(id),
    retry: 1,
  });

export const useJoinSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["joinSession"],
    mutationFn: ({ id, inviteCode }) => sessionApi.joinSession(id, inviteCode),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activeSessions"] });
      queryClient.invalidateQueries({ queryKey: ["mySessions"] });
      toast.success("Joined session");
    },
    onError: (error) =>
      toast.error(error.response?.data?.message || "Failed to join session"),
  });
};

export const useStartSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["startSession"],
    mutationFn: sessionApi.startSession,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["session", id] });
      queryClient.invalidateQueries({ queryKey: ["activeSessions"] });
      toast.success("Interview started");
    },
    onError: (error) =>
      toast.error(error.response?.data?.message || "Failed to start session"),
  });
};

export const useEndSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["endSession"],
    mutationFn: sessionApi.endSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activeSessions"] });
      queryClient.invalidateQueries({ queryKey: ["mySessions"] });
      queryClient.invalidateQueries({ queryKey: ["myRecentSessions"] });
      queryClient.invalidateQueries({ queryKey: ["practiceProgress"] });
      toast.success("Session ended");
    },
    onError: (error) =>
      toast.error(error.response?.data?.message || "Failed to end session"),
  });
};

export const useCancelSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["cancelSession"],
    mutationFn: sessionApi.cancelSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activeSessions"] });
      queryClient.invalidateQueries({ queryKey: ["mySessions"] });
      toast.success("Session cancelled");
    },
    onError: (error) =>
      toast.error(error.response?.data?.message || "Failed to cancel session"),
  });
};
