# Tools Directory

This directory contains utility scripts and tools for the HR System project.

## Available Tools

### `generate-password-hashes.js`

A general-purpose tool to generate bcrypt password hashes.

**Usage:**

1. **Single password:**
   ```bash
   node generate-password-hashes.js <password> [saltRounds]
   ```
   Example:
   ```bash
   node generate-password-hashes.js mypassword
   node generate-password-hashes.js mypassword 12
   ```

2. **Batch mode (multiple passwords):**
   ```bash
   node generate-password-hashes.js --batch <password1> <password2> ...
   ```
   Example:
   ```bash
   node generate-password-hashes.js --batch admin123 password123 secret456
   ```

3. **Interactive mode:**
   ```bash
   node generate-password-hashes.js --interactive
   ```
   Prompts you to enter passwords one by one. Type "exit" when done.

4. **Show help:**
   ```bash
   node generate-password-hashes.js
   ```

**Parameters:**
- `password` - The password to hash
- `saltRounds` - Optional. Number of salt rounds (4-31, default: 10)
- `--batch` or `-b` - Batch mode for multiple passwords
- `--interactive` or `-i` - Interactive mode

**Examples:**
```bash
# Generate hash for a single password
node generate-password-hashes.js admin123

# Generate hash with custom salt rounds
node generate-password-hashes.js admin123 12

# Generate hashes for multiple passwords
node generate-password-hashes.js --batch admin123 password123 secret456

# Interactive mode
node generate-password-hashes.js --interactive
```

## Adding New Tools

When adding new tools:
1. Place them in this `tools/` directory
2. Add a description in this README
3. Include usage instructions
4. Make scripts executable if needed

