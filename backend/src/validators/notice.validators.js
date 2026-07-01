import { body } from "express-validator";

export const createNoticeValidator = [
  body("title")
    .trim()
    .isLength({ min: 3, max: 160 })
    .withMessage("Title must be between 3 and 160 characters"),
  body("message")
    .trim()
    .isLength({ min: 10, max: 3000 })
    .withMessage("Message must be between 10 and 3000 characters"),
  body("isImportant")
    .optional()
    .isBoolean()
    .withMessage("isImportant must be true or false")
    .toBoolean()
];
