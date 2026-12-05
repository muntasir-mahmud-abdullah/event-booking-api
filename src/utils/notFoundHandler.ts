import type { RequestHandler } from "express";

const notFoundHandler: RequestHandler = (req, res, next) => {
  return res.status(404).json({
    success: false,
    message: "Route not found",
  });
};

export default notFoundHandler;
