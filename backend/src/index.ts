import app from "./app.ts";
import { connectDB } from "./database/db.ts";

const port = Number(process.env.PORT || 4001);

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server is running on http://localhost:${port}`);
    });
  })
  .catch((error: unknown) => {
    console.error("Backend startup failed", error);
    process.exitCode = 1;
  });
