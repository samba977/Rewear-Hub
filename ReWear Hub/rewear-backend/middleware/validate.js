// middlewares/validate.js
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const errorMsg = result.error.errors.map((err) => err.message).join(', ');
    return res.status(400).json({ message: errorMsg });
  }
  next();
};
