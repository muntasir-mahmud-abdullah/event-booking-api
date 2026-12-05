import type { Router } from "express";
import express from "express";
import { eventController } from "./event.controller";
import authenticate from "../../middleware/authenticate";
import authorize from "../../middleware/authorize";

export const eventRouter: Router = express.Router();

eventRouter.post("/",authenticate,authorize("organizer"), eventController.createEvent);
eventRouter.get("/", eventController.getEvents);
eventRouter.get("/:id", eventController.getEventById);
eventRouter.patch("/:id",authenticate,authorize("organizer"), eventController.updateEvent);
eventRouter.delete("/:id",authenticate,authorize("organizer"), eventController.deleteEvent);
