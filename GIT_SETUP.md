# Git Repository Setup - GearGuard

## ✅ Pre-flight Checklist

Before initializing git, verify:

1. **No .env files exist** (or they'll be ignored) ✓
2. **.gitignore is configured** ✓
3. **No sensitive data in code** ✓

## 🚀 Initialize Git Repository

You can safely create a git repository:

```bash
# Initialize git repository
git init

# Add all files (respecting .gitignore)
git add .

# Create initial commit
git commit -m "Initial commit: GearGuard Maintenance Tracker"

# (Optional) Add remote repository
git remote add origin <your-repo-url>

# (Optional) Push to remote
git branch -M main
git push -u origin main
```

## 📋 What Will Be Committed

✅ **Will be committed:**

- All source code (backend & frontend)
- Configuration files (package.json, etc.)
- Documentation (README.md, etc.)
- `.env.example` files (safe template)

❌ **Will NOT be committed:**

- `.env` files (contains passwords/secrets)
- `node_modules/` folders
- Build folders
- IDE settings
- Log files

## 🔒 Security Reminder

**NEVER commit:**

- `.env` files (already in .gitignore)
- Database passwords
- JWT secrets
- API keys

The `.gitignore` already protects these, but double-check before pushing!

## 🎯 Quick Verification

Before your first commit, verify what will be included:

```bash
git status
```

You should NOT see:

- Any `.env` files
- `node_modules/` folders
- `backend/.env` or `frontend/.env`

You SHOULD see:

- Source code files
- `package.json` files
- Documentation files
- `.gitignore` itself

## 📝 Recommended First Commit Message

```
Initial commit: GearGuard Maintenance Tracker

- Full-stack maintenance management system
- React frontend with Kanban board and Calendar
- Node.js/Express backend with MySQL
- JWT authentication and role-based access control
```

## 🔄 If You Already Committed .env by Mistake

If you accidentally committed a `.env` file:

```bash
# Remove from git (but keep local file)
git rm --cached backend/.env
git rm --cached frontend/.env

# Update .gitignore (already done)
# Then commit the fix
git commit -m "Remove .env files from git"

# If already pushed, you need to force push
# WARNING: Only do this if you've rotated all secrets!
git push --force
```

## ✅ You're Ready!

Your repository is safe to initialize. The `.gitignore` will protect all sensitive files automatically.
