import type { Router } from "express";
import express from "express";
import { eventController } from "./event.controller";

export const eventRouter: Router = express.Router();

eventRouter.post("/", eventController.createEvent);
eventRouter.get("/", eventController.getEvents);
eventRouter.get("/:id", eventController.getEventById);
eventRouter.patch("/:id", eventController.updateEvent);
eventRouter.delete("/:id", eventController.deleteEvent);
