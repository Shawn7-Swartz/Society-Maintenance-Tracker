import { body } from "express-validator";

export const updateSettingsValidator = [
  body("overdueThresholdDays")
    .isInt({ min: 1, max: 365 })
    .withMessage("Overdue threshold must be between 1 and 365 days")
    .toInt()
];
