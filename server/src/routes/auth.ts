import { Router, Request, Response } from "express";

interface UserRecord {
  id: string;
  name: string;
  email: string;
  password: string;
  role: string;
}

const users: UserRecord[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john@example.com",
    password: "123456",
    role: "Owner",
  },
  {
    id: "2",
    name: "Sarah Johnson",
    email: "sarah@example.com",
    password: "123456",
    role: "Manager",
  },
];

export const authRouter = Router();

authRouter.post("/login", (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = users.find(
    (u) => u.email === normalizedEmail && u.password === password
  );

  if (!user) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const { password: _, ...safeUser } = user;
  res.json({ user: safeUser });
});

authRouter.post("/register", (req: Request, res: Response) => {
  const {
    name,
    email,
    password,
    role = "User",
  } = req.body as {
    name?: string;
    email?: string;
    password?: string;
    role?: string;
  };

  if (!name || !email || !password) {
    res.status(400).json({ error: "Name, email, and password are required" });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = users.find((u) => u.email === normalizedEmail);

  if (existingUser) {
    res.status(409).json({ error: "A user with that email already exists" });
    return;
  }

  const newUser: UserRecord = {
    id: String(users.length + 1),
    name: name.trim(),
    email: normalizedEmail,
    password,
    role,
  };

  users.push(newUser);
  const { password: _, ...safeUser } = newUser;
  res.status(201).json({ user: safeUser });
});
