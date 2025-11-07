/**
 * Password Hash Generator
 * 
 * A general-purpose tool to generate bcrypt password hashes
 * 
 * Usage:
 *   node generate-password-hashes.js <password>
 *   node generate-password-hashes.js <password> <saltRounds>
 *   node generate-password-hashes.js --batch <password1> <password2> ...
 *   node generate-password-hashes.js --interactive
 */

const bcrypt = require('bcrypt');
const readline = require('readline');

const DEFAULT_SALT_ROUNDS = 10;

// Create readline interface for interactive mode
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

/**
 * Generate a bcrypt hash for a password
 */
async function generateHash(password, saltRounds = DEFAULT_SALT_ROUNDS) {
  if (!password || password.trim() === '') {
    throw new Error('Password cannot be empty');
  }
  
  if (saltRounds < 4 || saltRounds > 31) {
    throw new Error('Salt rounds must be between 4 and 31');
  }
  
  const hash = await bcrypt.hash(password, saltRounds);
  return hash;
}

/**
 * Generate hash for a single password
 */
async function generateSingleHash(password, saltRounds = DEFAULT_SALT_ROUNDS) {
  try {
    const hash = await generateHash(password, saltRounds);
    console.log('\n🔐 Password Hash Generated');
    console.log('='.repeat(60));
    console.log(`Password: ${password}`);
    console.log(`Salt Rounds: ${saltRounds}`);
    console.log(`Hash: ${hash}`);
    console.log('='.repeat(60));
    return hash;
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

/**
 * Generate hashes for multiple passwords
 */
async function generateBatchHashes(passwords, saltRounds = DEFAULT_SALT_ROUNDS) {
  console.log('\n🔐 Generating Multiple Password Hashes');
  console.log('='.repeat(60));
  
  const results = [];
  
  for (let i = 0; i < passwords.length; i++) {
    const password = passwords[i];
    try {
      const hash = await generateHash(password, saltRounds);
      results.push({ password, hash });
      console.log(`\n${i + 1}. Password: ${password}`);
      console.log(`   Hash: ${hash}`);
    } catch (error) {
      console.error(`\n${i + 1}. Password: ${password}`);
      console.error(`   Error: ${error.message}`);
    }
  }
  
  console.log('\n' + '='.repeat(60));
  console.log(`✅ Generated ${results.length} hash(es)`);
  
  return results;
}

/**
 * Interactive mode - prompt user for passwords
 */
async function interactiveMode() {
  console.log('\n🔐 Interactive Password Hash Generator');
  console.log('='.repeat(60));
  console.log('Enter passwords to hash (type "exit" or "quit" to finish)\n');
  
  const results = [];
  let count = 1;
  
  const askPassword = () => {
    rl.question(`Password ${count} (or "exit" to finish): `, async (input) => {
      if (input.toLowerCase() === 'exit' || input.toLowerCase() === 'quit') {
        if (results.length === 0) {
          console.log('\nNo passwords hashed.');
        } else {
          console.log('\n\n📋 Summary:');
          console.log('='.repeat(60));
          results.forEach((result, index) => {
            console.log(`\n${index + 1}. Password: ${result.password}`);
            console.log(`   Hash: ${result.hash}`);
          });
        }
        rl.close();
        return;
      }
      
      if (input.trim() === '') {
        console.log('⚠️  Empty password, skipping...\n');
        askPassword();
        return;
      }
      
      try {
        const hash = await generateHash(input.trim());
        results.push({ password: input.trim(), hash });
        console.log(`   ✅ Hash: ${hash}\n`);
        count++;
        askPassword();
      } catch (error) {
        console.error(`   ❌ Error: ${error.message}\n`);
        askPassword();
      }
    });
  };
  
  askPassword();
}

/**
 * Main function
 */
async function main() {
  const args = process.argv.slice(2);
  
  // Interactive mode
  if (args.includes('--interactive') || args.includes('-i')) {
    await interactiveMode();
    return;
  }
  
  // Batch mode
  if (args.includes('--batch') || args.includes('-b')) {
    const batchIndex = args.indexOf('--batch') !== -1 
      ? args.indexOf('--batch') 
      : args.indexOf('-b');
    const passwords = args.slice(batchIndex + 1);
    
    if (passwords.length === 0) {
      console.error('❌ Error: No passwords provided for batch mode');
      console.log('Usage: node generate-password-hashes.js --batch <password1> <password2> ...');
      process.exit(1);
    }
    
    await generateBatchHashes(passwords);
    return;
  }
  
  // Single password mode
  if (args.length === 0) {
    console.log('🔐 Password Hash Generator');
    console.log('='.repeat(60));
    console.log('\nUsage:');
    console.log('  node generate-password-hashes.js <password> [saltRounds]');
    console.log('  node generate-password-hashes.js --batch <password1> <password2> ...');
    console.log('  node generate-password-hashes.js --interactive');
    console.log('\nExamples:');
    console.log('  node generate-password-hashes.js mypassword');
    console.log('  node generate-password-hashes.js mypassword 12');
    console.log('  node generate-password-hashes.js --batch pass1 pass2 pass3');
    console.log('  node generate-password-hashes.js --interactive');
    process.exit(0);
  }
  
  const password = args[0];
  const saltRounds = args[1] ? parseInt(args[1]) : DEFAULT_SALT_ROUNDS;
  
  if (isNaN(saltRounds)) {
    console.error('❌ Error: Salt rounds must be a number');
    process.exit(1);
  }
  
  await generateSingleHash(password, saltRounds);
}

// Run the main function
main().catch((error) => {
  console.error('❌ Error:', error.message);
  process.exit(1);
});

