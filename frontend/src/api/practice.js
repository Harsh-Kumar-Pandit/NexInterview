import axiosInstance from "../lib/axios";

export const practiceApi = {
  getProblems: async () => {
    const res = await axiosInstance.get("/practice/problems");
    return res.data;
  },
  getProblem: async (problemId) => {
    const res = await axiosInstance.get(`/practice/problems/${encodeURIComponent(problemId)}`);
    return res.data;
  },
  runProblemSolution: async (problemId, payload) => {
    const res = await axiosInstance.post(
      `/practice/problems/${encodeURIComponent(problemId)}/run`,
      payload
    );
    return res.data;
  },
  submitProblemSolution: async (problemId, payload) => {
    const res = await axiosInstance.post(
      `/practice/problems/${encodeURIComponent(problemId)}/submit`,
      payload
    );
    return res.data;
  },
  getAllDrafts: async () => {
    const res = await axiosInstance.get("/practice/drafts");
    return res.data;
  },
  getDraft: async (problemId, language) => {
    const res = await axiosInstance.get(`/practice/drafts/${problemId}/${language}`);
    return res.data;
  },
  saveDraft: async (problemId, language, { code, clientUpdatedAt }) => {
    const res = await axiosInstance.put(`/practice/drafts/${problemId}/${language}`, {
      code,
      clientUpdatedAt,
    });
    return res.data;
  },
  getNote: async (problemId) => {
    const res = await axiosInstance.get(`/practice/notes/${problemId}`);
    return res.data;
  },
  saveNote: async (problemId, content) => {
    const res = await axiosInstance.put(`/practice/notes/${problemId}`, { content });
    return res.data;
  },
  getPrepProgress: async (categoryType) => {
    const query = categoryType ? `?categoryType=${encodeURIComponent(categoryType)}` : "";
    const res = await axiosInstance.get(`/practice/prep${query}`);
    return res.data;
  },
  upsertPrepAnswer: async (categoryType, questionId, payload) => {
    const res = await axiosInstance.put(
      `/practice/prep/${encodeURIComponent(categoryType)}/${encodeURIComponent(questionId)}`,
      payload
    );
    return res.data;
  },
  recordAttempt: async (payload) => {
    const res = await axiosInstance.post("/practice/attempts", payload);
    return res.data;
  },
  getProblemHistory: async (problemId) => {
    const res = await axiosInstance.get(`/practice/history/${problemId}`);
    return res.data;
  },
  getProgressSummary: async () => {
    const res = await axiosInstance.get("/practice/progress");
    return res.data;
  },
  getUserProfile: async () => {
    const res = await axiosInstance.get("/practice/profile");
    return res.data;
  },
  updatePreferences: async (prefs) => {
    const res = await axiosInstance.patch("/practice/preferences", prefs);
    return res.data;
  },
  toggleBookmark: async (problemId) => {
    const res = await axiosInstance.post(`/practice/bookmarks/${problemId}`);
    return res.data;
  },
};
