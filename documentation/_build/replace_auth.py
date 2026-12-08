p = r"C:\Users\Ansh_Solanki\Desktop\project\tantu3\backend\server.js"
s = open(p, encoding="utf-8").read()
start = s.index("// ====================== AUTH ROUTES")
end = s.index("// Start the Express server")
new_block = '''// ====================== AUTH ROUTES (Login / Register) ======================
// Uses XAMPP MySQL (table: users). Falls back to memory mode if MySQL is down.

// Register a new customer account
app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Please fill in all fields." });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters." });
  }

  const lowerEmail = email.toLowerCase();

  // Memory fallback (MySQL not available)
  if (!mysqlReady) {
    const exists = memoryUsers.find((u) => u.email === lowerEmail);
    if (exists) return res.status(400).json({ message: "An account with this email already exists." });
    const hashed = await bcrypt.hash(password, 10);
    memoryUsers.push({ name, email: lowerEmail, password: hashed });
    const token = jwt.sign({ name, email: lowerEmail }, JWT_SECRET, { expiresIn: "7d" });
    return res.status(201).json({ message: "Account created.", token, user: { name, email: lowerEmail } });
  }

  // MySQL mode
  try {
    const [rows] = await mysqlPool.query("SELECT id FROM users WHERE email = ?", [lowerEmail]);
    if (rows.length > 0) {
      return res.status(400).json({ message: "An account with this email already exists." });
    }
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await mysqlPool.query(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, lowerEmail, hashed]
    );
    const token = jwt.sign({ id: result.insertId, name, email: lowerEmail }, JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({ message: "Account created.", token, user: { name, email: lowerEmail } });
  } catch (error) {
    res.status(500).json({ message: "Failed to register.", error: error.message });
  }
});

// Log in an existing customer
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Please enter email and password." });
  }

  const lowerEmail = email.toLowerCase();

  // Memory fallback
  if (!mysqlReady) {
    const user = memoryUsers.find((u) => u.email === lowerEmail);
    if (!user) return res.status(401).json({ message: "Invalid email or password." });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid email or password." });
    const token = jwt.sign({ name: user.name, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
    return res.status(200).json({ message: "Login successful.", token, user: { name: user.name, email: user.email } });
  }

  // MySQL mode
  try {
    const [rows] = await mysqlPool.query("SELECT id, name, email, password FROM users WHERE email = ?", [lowerEmail]);
    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password." });
    }
    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid email or password." });
    const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
    res.status(200).json({ message: "Login successful.", token, user: { name: user.name, email: user.email } });
  } catch (error) {
    res.status(500).json({ message: "Failed to log in.", error: error.message });
  }
});

'''
s = s[:start] + new_block + s[end:]
open(p, "w", encoding="utf-8").write(s)
print("done")
