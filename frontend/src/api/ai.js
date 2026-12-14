import axiosInstance from "../lib/axios";

export const reviewCode = async (data) => {
  const res = await axiosInstance.post("/ai/review", data);
  return res.data;
};

export const explainCode = async (data) => {
  const res = await axiosInstance.post("/ai/explain", data);
  return res.data;
};

export const askAiInterviewer = async (data) => {
  const res = await axiosInstance.post("/ai/interviewer", data);
  return res.data;
};

export const reviewHrAnswer = async (data) => {
  const res = await axiosInstance.post("/ai/hr-review", data);
  return res.data;
};

export const explainTechQuestion = async (data) => {
  const res = await axiosInstance.post("/ai/tech-explain", data);
  return res.data;
};
