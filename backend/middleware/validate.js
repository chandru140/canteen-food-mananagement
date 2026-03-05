const { z } = require('zod');

const validate = (schema) => (req, res, next) => {
    try {
        schema.parse(req.body);
        next();
    } catch (err) {
        return res.status(400).json({ 
            message: "Validation failed", 
            errors: err.errors.map(e => ({ path: e.path, message: e.message }))
        });
    }
};

const schemas = {
    register: z.object({
        name: z.string().min(2, "Name must be at least 2 characters"),
        email: z.string().email("Invalid email format"),
        password: z.string().min(6, "Password must be at least 6 characters")
    }),
    login: z.object({
        email: z.string().email("Invalid email format").optional(),
        password: z.string().min(1, "Password is required"),
        role: z.enum(["student", "admin"])
    }),
    order: z.object({
        cart: z.array(z.object({
            id: z.number(),
            name: z.string(),
            price: z.number(),
            quantity: z.number().min(1)
        })).min(1, "Cart cannot be empty"),
        order_mode: z.enum(["Dine In", "Take Away"]),
        table_no: z.string().optional().nullable(),
        pickup_token: z.string().optional().nullable(),
        total: z.number().positive()
    })
};

module.exports = { validate, schemas };
