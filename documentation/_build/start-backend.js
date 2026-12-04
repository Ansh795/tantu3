// Launches a REAL in-memory MongoDB on port 27017, then starts the existing
// TANTU Express backend (backend/server.js) unchanged.
// This lets us test the real API + database without installing MongoDB system-wide.
const { MongoMemoryServer } = require("mongodb-memory-server");

(async () => {
  const mongod = await MongoMemoryServer.create({
    instance: { port: 27017, ip: "127.0.0.1", dbName: "tantu_tailoring" },
  });
  console.log("In-memory MongoDB ready at:", mongod.getUri());
  require("../../backend/server.js");
})().catch((err) => {
  console.error("Failed to start in-memory MongoDB:", err);
  process.exit(1);
});