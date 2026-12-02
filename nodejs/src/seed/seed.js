require("dotenv").config();

const { connectDatabase, disconnectDatabase } = require("../config/db");
const userRepository = require("../repositories/userRepository");


const email = (process.env.SEED_AGENT_EMAIL || "agent@frostflour.tn").toLowerCase();
const password = process.env.SEED_AGENT_PASSWORD || "agent123";

async function seed() {

  await connectDatabase();
  if (await userRepository.existsByEmail(email)) {
    console.log(`Agent ${email} already exists, nothing to do.`);
  } else {
    await userRepository.createAgent({
      firstName: "Admin",
      lastName: "Agent",
      email,
      phone: "00000000",
      password, 
    });
    console.log(`First Agent created: ${email} / ${password}`);
  }

  await disconnectDatabase();
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
