import { generateJSON } from "./slm.js";

(async () => {
  try {
    const result = await generateJSON("./test.jpg"); // Path to any fashion image
    console.log("\n🎯 Final Clean JSON Output:\n", result);
  } catch (err) {
    console.error("❌ Test failed:", err);
  }
})();

