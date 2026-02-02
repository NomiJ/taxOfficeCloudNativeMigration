require('dotenv').config();

const { MongoClient, ServerApiVersion } = require('mongodb');
const dbUser = process.env.dbUser;
const dbPassword = process.env.dbPassword;
if (!dbUser || !dbPassword) throw new Error('Missing DB credentials in .env');

const uri = `mongodb+srv://${encodeURIComponent(dbUser)}:${encodeURIComponent(dbPassword)}@taxofficecluster.vjbpagn.mongodb.net/?appName=TaxOfficeCluster`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});
async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");

    const db = client.db('tax_office');
    // Drop all existing collections before inserting sample data
    const existing = await db.listCollections().toArray();
    for (const c of existing) {
      try {
        await db.collection(c.name).drop();
        console.log(`Dropped collection: ${c.name}`);
      } catch (err) {
        // ignore if already dropped or namespace not found
        if (err.codeName && err.codeName === 'NamespaceNotFound') continue;
        console.warn(`Failed to drop ${c.name}:`, err.message || err);
      }
    }
    
    // Insert Taxpayers
    await db.collection('taxpayers').insertMany([
      {
        "_id": "taxpayer001",
        "first_name": "John",
        "last_name": "Doe",
        "tax_id": "TX123456",
        "dob": new Date("1985-04-12"),
        "contact": {
          "email": "john.doe@example.com",
          "phone": "555-123-4567"
        },
        "address": {
          "street": "123 Main St",
          "city": "Melbourne",
          "state": "VIC",
          "zip": "3000"
        },
        "registered_date": new Date("2010-01-15")
      }
    ]);

    // Insert Tax Returns
    await db.collection('tax_returns').insertMany([
      {
        "_id": "return001",
        "taxpayer_id": "taxpayer001",
        "year": 2025,
        "income": 95000,
        "deductions": 12000,
        "tax_paid": 18000,
        "status": "filed",
        "submission_date": new Date("2026-01-15"),
        "attachments": ["w2.pdf", "receipt.pdf"]
      },
      {
        "_id": "return002",
        "taxpayer_id": "taxpayer001",
        "year": 2024,
        "income": 90000,
        "deductions": 10000,
        "tax_paid": 17000,
        "status": "audited",
        "submission_date": new Date("2025-01-15"),
        "attachments": ["w2.pdf", "receipt.pdf"]
      }
    ]);

    // Insert Audits
    await db.collection('audits').insertMany([
      {
        "_id": "audit001",
        "return_id": "return002",
        "auditor": "Alice Smith",
        "start_date": new Date("2025-02-01"),
        "end_date": new Date("2025-02-15"),
        "findings": [
          "Incorrect deduction claim",
          "Missing attachment"
        ],
        "status": "completed"
      }
    ]);

    // Insert Payments
    await db.collection('payments').insertMany([
      {
        "_id": "payment001",
        "taxpayer_id": "taxpayer001",
        "return_id": "return001",
        "amount": 18000,
        "method": "bank_transfer",
        "date_paid": new Date("2026-01-20"),
        "status": "completed"
      },
      {
        "_id": "payment002",
        "taxpayer_id": "taxpayer001",
        "return_id": "return002",
        "amount": 17000,
        "method": "credit_card",
        "date_paid": new Date("2025-01-22"),
        "status": "completed"
      }
    ]);

    console.log("tax_office sample database created successfully!");
  } finally {
    // Ensures that the client will close when you finish/error
    await client.close();
  }
}
run().catch(console.dir);
