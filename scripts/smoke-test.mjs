import assert from "node:assert/strict";

const BASE = process.env.SMOKE_BASE || "http://127.0.0.1:3199";

async function checkPage(path, expectedText) {
  const res = await fetch(`${BASE}${path}`);
  assert.equal(res.status, 200, `GET ${path} expected 200, got ${res.status}`);
  const html = await res.text();
  if (expectedText) {
    assert.ok(
      html.includes(expectedText),
      `GET ${path} missing expected text: "${expectedText}"`
    );
  }
  console.log(`PASS GET ${path} (${res.status})`);
}

async function run() {
  // 1. Public pages
  await checkPage("/", "Make The World");
  await checkPage("/about", "We Believe In A More Humane World.");
  await checkPage("/causes", "Different Causes. One Shared Humanity.");
  await checkPage("/animal-welfare", "Because Every Life Matters.");
  await checkPage("/impact", "Your Support. Real Stories. Meaningful Impact.");
  await checkPage("/campaigns", "Kindness Is Better When We Act Together.");
  await checkPage("/campaigns/street-bowl-feeding-drive-demo", "Campaign Story");
  await checkPage("/donate", "Your Kindness Can Change a Life.");
  await checkPage("/volunteer", "Be The Reason Someone Smiles Today.");
  await checkPage("/contact", "help.humanhood@gmail.com");
  await checkPage("/faq", "Honest Answers, Clearly Shared.");
  await checkPage("/privacy-policy", "Privacy Policy");
  await checkPage("/terms", "Terms and Conditions");
  await checkPage("/donation-refund-policy", "Donation and Refund Policy");
  await checkPage("/sitemap.xml", "<urlset");
  await checkPage("/robots.txt", "User-Agent");

  // 2. Health endpoint
  const healthRes = await fetch(`${BASE}/api/health`);
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.status, "ok");
  assert.equal(health.database, "connected");
  console.log("PASS /api/health", health.paymentMode);

  // 3. Donation order creation + signature verification + idempotency + success page
  const orderRes = await fetch(`${BASE}/api/donations/create-order`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      amountInr: 500,
      frequency: "one-time",
      donorName: "Test Supporter",
      donorEmail: "test.supporter@example.com",
      donorMobile: "+91 9800000000",
      message: "For street dogs",
      isAnonymous: false,
      consentAccepted: true,
      campaignSlug: "street-bowl-feeding-drive-demo",
    }),
  });
  assert.equal(orderRes.status, 200, "create-order should return 200");
  const orderJson = await orderRes.json();
  assert.ok(orderJson.reference.startsWith("HH-"));
  assert.ok(orderJson.simulationPayload?.paymentId);

  const verifyRes = await fetch(`${BASE}/api/donations/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      orderId: orderJson.orderId,
      paymentId: orderJson.simulationPayload.paymentId,
      signature: orderJson.simulationPayload.signature,
      outcome: "success",
    }),
  });
  assert.equal(verifyRes.status, 200);
  const verifyJson = await verifyRes.json();
  assert.equal(verifyJson.status, "verified");

  // Duplicate verification idempotency check
  const dupRes = await fetch(`${BASE}/api/donations/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      orderId: orderJson.orderId,
      paymentId: orderJson.simulationPayload.paymentId,
      signature: orderJson.simulationPayload.signature,
      outcome: "success",
    }),
  });
  assert.equal(dupRes.status, 200);
  const dupJson = await dupRes.json();
  assert.equal(dupJson.alreadyProcessed, true);
  console.log("PASS donation order + verify + duplicate guard", orderJson.reference);

  await checkPage(
    `/donate/success?ref=${encodeURIComponent(orderJson.reference)}`,
    "Thank You for Choosing Kindness."
  );

  // 4. Volunteer submission
  const volRes = await fetch(`${BASE}/api/volunteers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Aarav Test",
      email: "aarav.test@example.com",
      mobile: "9876543210",
      city: "Bengaluru",
      age: 24,
      occupation: "Architect",
      interests: ["Animal Care & Feeding", "Photography & Videography"],
      skills: "Photography",
      availability: "Weekends (2–4 hours)",
      motivation: "I want to help neighbourhood dogs and document community care.",
      consentAccepted: true,
    }),
  });
  assert.equal(volRes.status, 201);
  const volJson = await volRes.json();
  assert.equal(volJson.status, "submitted");
  console.log("PASS volunteer submission", volJson.applicationRef);

  // 5. Contact & Newsletter
  const contactRes = await fetch(`${BASE}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Meera Test",
      email: "meera.test@example.com",
      mobile: "",
      subject: "Community Collaboration",
      message: "Interested in setting up water bowls in our apartment lane.",
    }),
  });
  assert.equal(contactRes.status, 201);
  console.log("PASS contact submission");

  const newsRes = await fetch(`${BASE}/api/newsletter`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "newsletter.test@example.com",
      consentAccepted: true,
    }),
  });
  assert.equal(newsRes.status, 201);
  console.log("PASS newsletter subscription");

  // 6. Admin protection & login
  const unauthRes = await fetch(`${BASE}/api/admin/overview`);
  assert.equal(unauthRes.status, 401, "Admin overview must reject unauthenticated requests");

  const loginRes = await fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.ADMIN_EMAIL || "help.humanhood@gmail.com",
      password: process.env.ADMIN_PASSWORD || "humanhood-dev-admin",
    }),
  });
  assert.equal(loginRes.status, 200);
  const setCookie = loginRes.headers.get("set-cookie");
  assert.ok(setCookie && setCookie.includes("humanhood_admin_session="));
  const cookiePair = setCookie.split(";")[0];

  const authOverview = await fetch(`${BASE}/api/admin/overview`, {
    headers: { Cookie: cookiePair },
  });
  assert.equal(authOverview.status, 200);
  const overviewJson = await authOverview.json();
  assert.ok(overviewJson.donations.length >= 1);
  assert.ok(overviewJson.volunteers.length >= 1);
  assert.ok(overviewJson.contacts.length >= 1);
  assert.ok(overviewJson.newsletter.length >= 1);
  console.log("PASS admin auth & overview verified");

  // 7. PayFlow Direct UPI order + QR + UTR submission + Duplicate UTR guard + Admin Approve
  const upiOrderRes = await fetch(`${BASE}/api/donations/create-order`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      paymentMethod: "upi",
      amountInr: 250,
      frequency: "one-time",
      donorName: "UPI Smoke Donor",
      donorEmail: "upi.smoke@example.com",
      donorMobile: "+91 9876500001",
      consentAccepted: true,
    }),
  });
  assert.equal(upiOrderRes.status, 200);
  const upiOrder = await upiOrderRes.json();
  assert.equal(upiOrder.paymentMethod, "upi");
  assert.ok(upiOrder.qrDataUrl.startsWith("data:image/png;base64,"));
  assert.ok(upiOrder.upiIntent.startsWith("upi://pay?"));

  const utrRes = await fetch(`${BASE}/api/donations/submit-utr`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      reference: upiOrder.reference,
      utr: "325411223344",
    }),
  });
  assert.equal(utrRes.status, 200);
  const utrJson = await utrRes.json();
  assert.equal(utrJson.status, "pending");

  // Verify duplicate UTR is rejected on another UPI order
  const upiOrder2Res = await fetch(`${BASE}/api/donations/create-order`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      paymentMethod: "upi",
      amountInr: 500,
      frequency: "one-time",
      donorName: "Dup UTR Tester",
      donorEmail: "dup.utr@example.com",
      donorMobile: "+91 9876500002",
      consentAccepted: true,
    }),
  });
  const upiOrder2 = await upiOrder2Res.json();
  const dupUtrRes = await fetch(`${BASE}/api/donations/submit-utr`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      reference: upiOrder2.reference,
      utr: "325411223344",
    }),
  });
  assert.equal(dupUtrRes.status, 409, "Duplicate UTR across orders must return 409");

  // Admin approves the pending UPI UTR payment
  const ov2Res = await fetch(`${BASE}/api/admin/overview`, {
    headers: { Cookie: cookiePair },
  });
  const ov2Json = await ov2Res.json();
  const upiRow = ov2Json.donations.find((d) => d.reference === upiOrder.reference);
  assert.ok(upiRow && upiRow.utr_number === "325411223344");

  const approveRes = await fetch(`${BASE}/api/admin/donations/${upiRow.id}/review`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
    },
    body: JSON.stringify({ action: "approve" }),
  });
  assert.equal(approveRes.status, 200);
  const approveJson = await approveRes.json();
  assert.equal(approveJson.status, "verified");
  console.log(`PASS PayFlow UPI QR + UTR + duplicate guard + admin approval (${upiOrder.reference})`);
}

run().catch((err) => {
  console.error("SMOKE TEST FAILED:", err);
  process.exit(1);
});
