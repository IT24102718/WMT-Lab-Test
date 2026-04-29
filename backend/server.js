import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import dns from "node:dns";
import mongoose from "mongoose";
import itemRoutes from "./routes/itemRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Item Manager API is running..." });
});

app.use("/api/items", itemRoutes);

const PORT = process.env.PORT || 5000;

const parseMongoTxtOptions = (txtRecords) => {
  const joined = (txtRecords || [])
    .map((parts) => parts.join(""))
    .join("&");
  return new URLSearchParams(joined);
};

const buildDirectMongoUriFromSrv = async (mongoSrvUri) => {
  const match = mongoSrvUri.match(/^mongodb\+srv:\/\/(.+?)@([^/?#]+)(\/[^?#]*)?(\?[^#]*)?(#.*)?$/i);
  if (!match) {
    throw new Error("Invalid mongodb+srv URI format");
  }

  const auth = match[1];
  const host = match[2];
  const path = match[3] || "/";
  const queryString = (match[4] || "").replace(/^\?/, "");

  const resolver = new dns.Resolver();
  resolver.setServers(["8.8.8.8", "1.1.1.1"]);

  const [srvRecords, txtRecords] = await Promise.all([
    resolver.resolveSrv(`_mongodb._tcp.${host}`),
    resolver.resolveTxt(host).catch(() => []),
  ]);

  const hosts = srvRecords
    .map((r) => `${r.name}:${r.port}`)
    .join(",");

  const params = new URLSearchParams(queryString);
  const txtParams = parseMongoTxtOptions(txtRecords);
  for (const [key, value] of txtParams.entries()) {
    if (!params.has(key)) params.set(key, value);
  }

  if (!params.has("tls") && !params.has("ssl")) {
    params.set("tls", "true");
  }

  return `mongodb://${auth}@${hosts}${path}?${params.toString()}`;
};

const connectToMongo = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI is not set");

  try {
    await mongoose.connect(uri);
    return;
  } catch (error) {
    const isSrvUri = /^mongodb\+srv:\/\//i.test(uri);
    const isSrvLookupError =
      error?.message?.includes("querySrv") ||
      error?.message?.includes("_mongodb._tcp") ||
      error?.code === "ENOTFOUND";

    if (!isSrvUri || !isSrvLookupError) {
      throw error;
    }

    const directUri = await buildDirectMongoUriFromSrv(uri);
    await mongoose.connect(directUri);
  }
};

connectToMongo()
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection error:", error.message);
    process.exit(1);
  });