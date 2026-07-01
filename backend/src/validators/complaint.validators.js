import { body, query } from "express-validator";

const allowedStatuses = ["Open", "In Progress", "Resolved"];
const allowedPriorities = ["Low", "Medium", "High"];

export const createComplaintValidator = [
  body("category")
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("Category must be between 2 and 80 characters"),
  body("description")
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage("Description must be between 10 and 2000 characters")
];

export const adminComplaintFilterValidator = [
  query("status")
    .optional()
    .isIn(allowedStatuses)
    .withMessage("Status must be Open, In Progress, or Resolved"),
  query("dateFrom")
    .optional()
    .isISO8601()
    .withMessage("dateFrom must be a valid date"),
  query("dateTo")
    .optional()
    .isISO8601()
    .withMessage("dateTo must be a valid date")
];

export const updatePriorityValidator = [
  body("priority")
    .isIn(allowedPriorities)
    .withMessage("Priority must be Low, Medium, or High")
];

export const updateStatusValidator = [
  body("status")
    .isIn(allowedStatuses)
    .withMessage("Status must be Open, In Progress, or Resolved"),
  body("note")
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Note must be 1000 characters or fewer")
];
