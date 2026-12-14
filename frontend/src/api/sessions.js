import axiosInstance from "../lib/axios";

export const sessionApi = {
  createSession: async (data) => {
    const response = await axiosInstance.post("/session", data);
    return response.data;
  },
  getActiveSessions: async () => {
    const response = await axiosInstance.get("/session/active");
    return response.data;
  },
  getMySessions: async () => {
    const response = await axiosInstance.get("/session/mine");
    return response.data;
  },
  getMyRecentSessions: async () => {
    const response = await axiosInstance.get("/session/my-recent");
    return response.data;
  },
  getMyInvitations: async () => {
    const response = await axiosInstance.get("/session/invitations/mine");
    return response.data;
  },
  acceptInvitation: async (invitationId) => {
    const response = await axiosInstance.post(`/session/invitations/${invitationId}/accept`);
    return response.data;
  },
  rejectInvitation: async (invitationId) => {
    const response = await axiosInstance.post(`/session/invitations/${invitationId}/reject`);
    return response.data;
  },
  getSessionById: async (id, inviteCode = "") => {
    const query = inviteCode ? `?inviteCode=${encodeURIComponent(inviteCode)}` : "";
    const response = await axiosInstance.get(`/session/${id}${query}`);
    return response.data;
  },
  joinSession: async (id, inviteCode = "") => {
    const response = await axiosInstance.post(`/session/${id}/join`, { inviteCode });
    return response.data;
  },
  startSession: async (id) => {
    const response = await axiosInstance.patch(`/session/${id}/start`);
    return response.data;
  },
  endSession: async (id) => {
    const response = await axiosInstance.patch(`/session/${id}/end`);
    return response.data;
  },
  cancelSession: async (id) => {
    const response = await axiosInstance.patch(`/session/${id}/cancel`);
    return response.data;
  },
  updatePrivateNotes: async (id, notes) => {
    const response = await axiosInstance.patch(`/session/${id}/notes`, { notes });
    return response.data;
  },
  getEvaluation: async (id) => {
    const response = await axiosInstance.get(`/session/${id}/evaluation`);
    return response.data;
  },
  generateAutoEvaluation: async (id, code = "", answer = "") => {
    const response = await axiosInstance.post(`/session/${id}/evaluate/auto`, {
      code,
      answer,
    });
    return response.data;
  },
  submitHumanEvaluation: async (id, ratings) => {
    const response = await axiosInstance.post(`/session/${id}/evaluate/human`, ratings);
    return response.data;
  },
  getMyEvaluations: async () => {
    const response = await axiosInstance.get("/session/evaluations/mine");
    return response.data;
  },
  getStreamToken: async () => {
    const response = await axiosInstance.get("/chat/token");
    return response.data;
  },
};
