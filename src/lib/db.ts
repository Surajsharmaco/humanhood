import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

let dbInstance: DatabaseSync | null = null;

function resolveDbPath(): string {
  const defaultPath = process.env.VERCEL
    ? "/tmp/humanhood.db"
    : "./data/humanhood.db";
  const configured = process.env.DATABASE_PATH || defaultPath;
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(process.cwd(), configured);
}

export function getDb(): DatabaseSync {
  if (dbInstance) {
    return dbInstance;
  }

  const dbPath = resolveDbPath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  initializeSchema(db);
  seedInitialData(db);

  dbInstance = db;
  return db;
}

function initializeSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS donations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference TEXT NOT NULL UNIQUE,
      order_id TEXT NOT NULL UNIQUE,
      payment_id TEXT UNIQUE,
      amount_inr INTEGER NOT NULL,
      frequency TEXT NOT NULL CHECK(frequency IN ('one-time', 'monthly')),
      donor_name TEXT NOT NULL,
      donor_email TEXT NOT NULL,
      donor_mobile TEXT NOT NULL,
      message TEXT DEFAULT '',
      is_anonymous INTEGER NOT NULL DEFAULT 0,
      consent_accepted INTEGER NOT NULL DEFAULT 1,
      campaign_slug TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'created' CHECK(status IN ('created', 'pending', 'verified', 'failed')),
      gateway_mode TEXT NOT NULL DEFAULT 'test' CHECK(gateway_mode IN ('test', 'simulation', 'live')),
      webhook_verified INTEGER NOT NULL DEFAULT 0,
      email_sent INTEGER NOT NULL DEFAULT 0,
      payment_method TEXT NOT NULL DEFAULT 'razorpay',
      utr_number TEXT DEFAULT NULL,
      upi_id_used TEXT DEFAULT '',
      expires_at TEXT DEFAULT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS volunteers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      application_ref TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      mobile TEXT NOT NULL,
      city TEXT NOT NULL,
      age INTEGER NOT NULL,
      occupation TEXT NOT NULL,
      interests_json TEXT NOT NULL,
      skills TEXT DEFAULT '',
      availability TEXT NOT NULL,
      motivation TEXT NOT NULL,
      consent_accepted INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'submitted' CHECK(status IN ('submitted', 'under_review', 'contacted', 'archived')),
      admin_notes TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      summary TEXT NOT NULL,
      story TEXT NOT NULL,
      image_path TEXT NOT NULL,
      gallery_json TEXT NOT NULL DEFAULT '[]',
      target_amount_inr INTEGER,
      raised_amount_inr INTEGER,
      is_verified_raised INTEGER NOT NULL DEFAULT 0,
      is_demonstration INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('draft', 'active', 'completed')),
      updates_json TEXT NOT NULL DEFAULT '[]',
      transparency_note TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      mobile TEXT DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new', 'in_progress', 'resolved')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      consent_accepted INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'subscribed' CHECK(status IN ('subscribed', 'unsubscribed')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS impact_metrics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      metric_key TEXT NOT NULL UNIQUE,
      label TEXT NOT NULL,
      value_text TEXT DEFAULT '',
      unit TEXT DEFAULT '',
      is_verified INTEGER NOT NULL DEFAULT 0,
      source_note TEXT DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_content (
      content_key TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      value_text TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS email_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipient TEXT NOT NULL,
      subject TEXT NOT NULL,
      template TEXT NOT NULL,
      reference TEXT DEFAULT '',
      status TEXT NOT NULL,
      error_message TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Safe migrations for existing databases created prior to PayFlow UPI fields
  const donationCols = (
    db.prepare("PRAGMA table_info(donations)").all() as Array<{ name: string }>
  ).map((c) => c.name);

  if (!donationCols.includes("payment_method")) {
    db.exec(
      "ALTER TABLE donations ADD COLUMN payment_method TEXT NOT NULL DEFAULT 'razorpay';"
    );
  }
  if (!donationCols.includes("utr_number")) {
    db.exec("ALTER TABLE donations ADD COLUMN utr_number TEXT DEFAULT NULL;");
  }
  if (!donationCols.includes("upi_id_used")) {
    db.exec("ALTER TABLE donations ADD COLUMN upi_id_used TEXT DEFAULT '';");
  }
  if (!donationCols.includes("expires_at")) {
    db.exec("ALTER TABLE donations ADD COLUMN expires_at TEXT DEFAULT NULL;");
  }

  db.exec(
    "CREATE UNIQUE INDEX IF NOT EXISTS idx_donations_utr_unique ON donations(utr_number) WHERE utr_number IS NOT NULL AND utr_number != '';"
  );
}

function seedInitialData(db: DatabaseSync): void {
  const campaignCount = db
    .prepare("SELECT COUNT(*) as count FROM campaigns")
    .get() as { count: number };

  if (campaignCount.count === 0) {
    const insertCampaign = db.prepare(`
      INSERT INTO campaigns (
        slug, title, category, summary, story, image_path, gallery_json,
        target_amount_inr, raised_amount_inr, is_verified_raised, is_demonstration,
        status, updates_json, transparency_note
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const demoCampaigns = [
      {
        slug: "street-bowl-feeding-drive-demo",
        title: "Neighbourhood Bowl & Clean Water Initiative (Sample Layout)",
        category: "Food Support",
        summary:
          "Demonstration campaign layout illustrating how community feeding routes and earthen water bowl stations can be structured and tracked transparently.",
        story:
          "This sample campaign page demonstrates how HUMANHOOD presents focused feeding initiatives once active field programmes are verified.\n\nEach feeding initiative pairs wholesome, veterinarian-appropriate meals for street dogs and cats with clean, shaded clay water stations for urban birds and strays—managed by trained local volunteers in calm coordination with residents.\n\nAll numbers shown on this sample card are illustrative placeholders until live campaign figures are verified by the organisation.",
        image_path: "/images/real-feeding-strays.jpg",
        gallery_json: JSON.stringify([
          "/images/real-feeding-strays.jpg",
          "/images/real-street-dog.jpg",
          "/images/real-bird-water.jpg",
        ]),
        target_amount_inr: 75000,
        raised_amount_inr: null,
        is_verified_raised: 0,
        is_demonstration: 1,
        status: "active",
        updates_json: JSON.stringify([
          {
            date: "Template Update",
            title: "Sample Field Log Structure",
            body: "Verified feeding route logs, volunteer notes, and supply receipts will appear here once an active campaign launches.",
          },
        ]),
        transparency_note:
          "Demonstration layout: No verified fundraising total is claimed here. Real campaign budgets and utilisation breakdowns will be published before accepting campaign-specific public funds.",
      },
      {
        slug: "street-animal-medical-aid-demo",
        title: "First Aid & Veterinary Care Fund (Sample Layout)",
        category: "Medical Care",
        summary:
          "Demonstration layout for supporting emergency first aid, wound treatment, vaccinations, and safe post-care recovery for injured street animals.",
        story:
          "Injured street dogs and cats often need urgent, calm intervention—a clinic consultation, clean bandaging, antibiotics, or safe foster rest while they heal.\n\nThis campaign template is designed to track veterinary support needs clearly, pairing each verified case with honest updates and clinic expenditure notes.\n\nAll details on this demonstration entry remain editable in the protected Admin Dashboard.",
        image_path: "/images/real-vet-care.jpg",
        gallery_json: JSON.stringify([
          "/images/real-vet-care.jpg",
          "/images/real-puppy-mother.jpg",
        ]),
        target_amount_inr: 120000,
        raised_amount_inr: null,
        is_verified_raised: 0,
        is_demonstration: 1,
        status: "active",
        updates_json: JSON.stringify([
          {
            date: "Template Update",
            title: "Clinic Coordination Ready",
            body: "Verified treatment updates and anonymised veterinary documentation will be posted in this timeline.",
          },
        ]),
        transparency_note:
          "Demonstration layout: Raised figures remain unset until verified veterinary invoices and confirmed donations are recorded.",
      },
      {
        slug: "summer-water-bowls-birds-strays-demo",
        title: "Clay Water Bowls for Birds & Strays (Sample Layout)",
        category: "Animal Welfare",
        summary:
          "Demonstration layout for distributing shallow terracotta water bowls and reflective safety collars across warm urban neighbourhoods.",
        story:
          "During harsh summer heatwaves, clean drinking water becomes life-saving for city sparrows, pigeons, cats, and community dogs.\n\nThis sample campaign shows how seasonal protection drives—such as terracotta sakoras and reflective collars for night road safety—can be shared with supporters.",
        image_path: "/images/real-bird-water.jpg",
        gallery_json: JSON.stringify([
          "/images/real-bird-water.jpg",
          "/images/real-street-cat.jpg",
        ]),
        target_amount_inr: 45000,
        raised_amount_inr: null,
        is_verified_raised: 0,
        is_demonstration: 1,
        status: "active",
        updates_json: JSON.stringify([]),
        transparency_note:
          "Demonstration layout: Placeholder campaign structure ready for verified launch data.",
      },
      {
        slug: "community-essentials-dignity-kits-demo",
        title: "Community Care & Essential Ration Kits (Sample Layout)",
        category: "Community Initiatives",
        summary:
          "Demonstration layout for packing and distributing staple dry rations and hygiene essentials to underserved households with dignity.",
        story:
          "HUMANHOOD's commitment to compassion extends across species. When vulnerable families face sudden hardship, community volunteers come together to prepare clean, thoughtfully packed staple food and hygiene kits.\n\nThis demonstration page illustrates how community initiatives will document distribution milestones and open financial accountability.",
        image_path: "/images/real-children.jpg",
        gallery_json: JSON.stringify([
          "/images/real-children.jpg",
          "/images/real-elder-india.jpg",
        ]),
        target_amount_inr: 100000,
        raised_amount_inr: null,
        is_verified_raised: 0,
        is_demonstration: 1,
        status: "active",
        updates_json: JSON.stringify([]),
        transparency_note:
          "Demonstration layout: No fabricated beneficiaries, counts, or financial totals are displayed.",
      },
    ];

    for (const c of demoCampaigns) {
      insertCampaign.run(
        c.slug,
        c.title,
        c.category,
        c.summary,
        c.story,
        c.image_path,
        c.gallery_json,
        c.target_amount_inr,
        c.raised_amount_inr,
        c.is_verified_raised,
        c.is_demonstration,
        c.status,
        c.updates_json,
        c.transparency_note
      );
    }
  }

  const metricsCount = db
    .prepare("SELECT COUNT(*) as count FROM impact_metrics")
    .get() as { count: number };

  if (metricsCount.count === 0) {
    const insertMetric = db.prepare(`
      INSERT INTO impact_metrics (metric_key, label, value_text, unit, is_verified, source_note, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const metrics = [
      ["animals_fed", "Animals Fed", "", "meals", 0, "Awaiting verified field log count", 1],
      ["animals_rescued", "Animals Rescued", "", "rescues", 0, "Awaiting verified rescue ledger", 2],
      ["medical_treatments", "Medical Treatments Supported", "", "treatments", 0, "Awaiting verified clinic records", 3],
      ["volunteers_engaged", "Volunteers Engaged", "", "volunteers", 0, "Awaiting verified active roster", 4],
      ["community_initiatives", "Community Initiatives", "", "drives", 0, "Awaiting verified initiative log", 5],
    ] as const;

    for (const m of metrics) {
      insertMetric.run(m[0], m[1], m[2], m[3], m[4], m[5], m[6]);
    }
  }

  const contentCount = db
    .prepare("SELECT COUNT(*) as count FROM site_content")
    .get() as { count: number };

  if (contentCount.count === 0) {
    const insertContent = db.prepare(`
      INSERT INTO site_content (content_key, title, value_text)
      VALUES (?, ?, ?)
    `);

    insertContent.run(
      "about_our_story",
      "Our Story (Editable Placeholder)",
      "HUMANHOOD began with a simple belief: compassion is not an abstract ideal—it is something we practise daily in our streets, neighbourhoods, and communities. [Replace this placeholder in the Admin Dashboard with verified founder notes and organisational history.]"
    );
    insertContent.run(
      "about_why_we_exist",
      "Why HUMANHOOD Exists",
      "Every day, animals on our streets navigate hunger and injury while vulnerable families navigate silent hardship. HUMANHOOD exists to bridge empathy and practical action—inviting ordinary people to care consistently for every living being around them."
    );
    insertContent.run(
      "impact_transparency_statement",
      "Impact & Transparency Note",
      "Every contribution helps create a more compassionate world. Verified impact numbers, initiative documentation, and annual financial reports will only be published here once independently confirmed."
    );
  }

  // Ensure PayFlow Direct UPI configuration keys exist in site_content
  const ensureContent = db.prepare(`
    INSERT OR IGNORE INTO site_content (content_key, title, value_text)
    VALUES (?, ?, ?)
  `);
  ensureContent.run(
    "payflow_upi_id",
    "Official HUMANHOOD UPI ID (PayFlow 0% Fee)",
    ""
  );
  ensureContent.run(
    "payflow_merchant_name",
    "UPI Payee Display Name",
    "HUMANHOOD"
  );
}

export interface CampaignRecord {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  story: string;
  image_path: string;
  gallery_json: string;
  target_amount_inr: number | null;
  raised_amount_inr: number | null;
  is_verified_raised: number;
  is_demonstration: number;
  status: string;
  updates_json: string;
  transparency_note: string;
  created_at: string;
  updated_at: string;
}

export interface ImpactMetricRecord {
  id: number;
  metric_key: string;
  label: string;
  value_text: string;
  unit: string;
  is_verified: number;
  source_note: string;
  display_order: number;
  updated_at: string;
}
