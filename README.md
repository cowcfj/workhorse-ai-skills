# 🎸 Vibe Coding Skills

A curated collection of high-quality, zero-hallucination tools and skills designed for modern AI Agents (like Claude Code, Antigravity, Cline, etc.) to enhance their capabilities, enforce best practices, and automate zero-dependency workflows.

## 🌟 Featured Skills

### 1. `check-api-docs-first`
**Stop letting your AI guess outdated API signatures!**  
This skill forces your agent to proactively fetch the *latest* official documentation via MCP (like `context7`) BEFORE writing a single line of integration code. 

- **Zero Hallucination:** AI is strictly forbidden from inventing methods.
- **Zero Dependency:** Uses native MCP tools rather than relying on external CLIs.
- **Self-Learning:** Automatically annotates "Gotchas" to the Knowledge Graph so the AI gets smarter over time.

[👉 View Skill Details](./skills/check-api-docs-first/SKILL.md)

---

## 🚀 How to Use These Skills

### For Antigravity / Gemini Users
You can install these skills globally into your AI's brain:
```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/vibe-coding-skills.git

# Copy the desired skill to your local AI skills directory
cp -r vibe-coding-skills/skills/check-api-docs-first ~/.gemini/antigravity/skills/
```

### For Project-Specific Usage
You can drop the `skills` folder directly into your project's `.agents` or `.cursor` directory to enforce rules specifically for that project.

---

## 🤝 Contributing
Found a bug, or have a cool new workflow to share?  
Drop a PR! We love adding solid, vibe-enhancing skills to the collection.

## 📄 License
MIT License
