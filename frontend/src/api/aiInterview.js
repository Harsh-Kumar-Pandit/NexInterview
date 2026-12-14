import axiosInstance from "../lib/axios";

export const aiInterviewApi = {
  getResume: async () => {
    const res = await axiosInstance.get("/ai-interview/resume");
    return res.data;
  },

  uploadResume: async (file) => {
    const formData = new FormData();
    formData.append("resume", file);
    const res = await axiosInstance.post("/ai-interview/resume", formData, {
      timeout: 45_000,
    });
    return res.data;
  },

  deleteResume: async () => {
    const res = await axiosInstance.delete("/ai-interview/resume");
    return res.data;
  },

  getWallet: async () => {
    const res = await axiosInstance.get("/ai-interview/wallet");
    return res.data;
  },

  getEligibility: async () => {
    const res = await axiosInstance.get("/ai-interview/eligibility");
    return res.data;
  },

  startInterview: async (config) => {
    const res = await axiosInstance.post("/ai-interview/start", config, {
      timeout: 35_000,
    });
    return res.data;
  },

  getInterviewById: async (id) => {
    const res = await axiosInstance.get(`/ai-interview/${id}`);
    return res.data;
  },

  submitAnswer: async (id, payload) => {
    const res = await axiosInstance.post(`/ai-interview/${id}/answer`, payload, {
      timeout: 35_000,
    });
    return res.data;
  },

  completeInterview: async (id) => {
    const res = await axiosInstance.post(`/ai-interview/${id}/complete`, {}, {
      timeout: 40_000,
    });
    return res.data;
  },

  abandonInterview: async (id) => {
    const res = await axiosInstance.post(`/ai-interview/${id}/abandon`);
    return res.data;
  },

  getHistory: async () => {
    const res = await axiosInstance.get("/ai-interview/history/list");
    return res.data;
  },

  transcribeAudio: async (audioBlob) => {
    const formData = new FormData();
    formData.append("audio", audioBlob, "answer.webm");
    const res = await axiosInstance.post("/ai-interview/transcribe", formData, {
      timeout: 30_000,
    });
    return res.data;
  },
};
