import { MongoClient } from "mongodb";
import type { Domain } from "./domains";

if (!process.env.MONGODB_URI) {
  console.warn('Missing environment variable: "MONGODB_URI". MongoDB connection will fail.');
}

const uri = process.env.MONGODB_URI || "mongodb://localhost:27017";
const options = {};

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === "development") {
  const globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>;
  };

  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri, options);
    globalWithMongo._mongoClientPromise = client.connect();
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

export default clientPromise;

// Each domain has its own Mongo database on the same cluster/connection
// string. EV's "Mahindra" db is shared with the (unrelated) thermal-BTMS
// project, so its docs are tagged project="ev_range"; petrol/diesel each
// have an isolated database with nothing else writing to their
// `recommendation` collection, so no project tag is needed there — just
// the doc_type distinction, which all 3 domains use identically.
const DOMAIN_DB: Record<Domain, string> = {
  ev: "Mahindra",
  petrol: "Mahindra_petrol",
  diesel: "Mahindra_diesel",
};
const EV_PROJECT_TAG = "ev_range";
export const RECOMMENDATION_COLLECTION = "recommendation";

function baseFilter(domain: Domain): Record<string, unknown> {
  return domain === "ev" ? { project: EV_PROJECT_TAG } : {};
}

export async function getModelSummaryDoc(domain: Domain) {
  const client = await clientPromise;
  const db = client.db(DOMAIN_DB[domain]);
  return db.collection(RECOMMENDATION_COLLECTION).findOne({ ...baseFilter(domain), doc_type: "model_summary" });
}

export async function getLatestLiveCycleDoc(domain: Domain) {
  const client = await clientPromise;
  const db = client.db(DOMAIN_DB[domain]);
  return db
    .collection(RECOMMENDATION_COLLECTION)
    .findOne({ ...baseFilter(domain), doc_type: "live_cycle" }, { sort: { cycle_number: -1 } });
}
