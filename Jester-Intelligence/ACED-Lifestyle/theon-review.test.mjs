import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const source = readFileSync(
  new URL("./theon-analyst.html", import.meta.url),
  "utf8",
);
test("THEON standalone review, advanced packet and simulator isolation", async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || undefined,
  });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.route("https://theon.test/**", (r) =>
      r.fulfill({ contentType: "text/html", body: source }),
    );
    await page.goto("https://theon.test/");
    page.setDefaultTimeout(4000);
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
    }
    await page.click("#runReview");
    assert.match(await page.innerText("#reviewError"), /Enter/);
    await page.click("#example");
    assert.match(await page.innerText("#report"), /200 participants/);
    assert.match(await page.innerText("#report"), /independent reader/);
    await page.fill(
      "#claim",
      "<img src=x onerror=alert(1)> PMID: 9595617. Study of 34 people versus baseline, 95% CI.",
    );
    assert.equal(await page.isVisible("#exports"), false);
    await page.click("#runReview");
    assert.equal(await page.locator("#report .missing").count(), 0);
    assert.equal(await page.locator("#report img").count(), 0);
    await page.fill(
      "#claim",
      "A workflow is slow but stable. Its cookie settings vary.",
    );
    await page.click("#runReview");
    await page.click("#toStudio");
    const packet = await page.evaluate(() => latestPacket);
    assert.equal(packet.logic.epistemic.confidence, null);
    assert.equal(packet.logic.logic_surface.conflict_language, false);
    assert.equal(packet.logic.logic_surface.contradiction_detected, null);
    assert.ok(packet.reader.cleaned_text.includes("cookie"));
    assert.equal(packet.agent_verdict.structural_verdict, "REVIEW");
    assert.equal(packet.agent_verdict.execution_allowed, false);
    assert.equal(packet.agent_verdict.admissible_downstream, false);
    assert.equal(packet.scholar_packet.evidence_review.source_verified, false);
    assert.equal(packet.signature.scope, "SIMULATION_ONLY");
    assert.equal(
      await page.evaluate(() =>
        buildDeepAuditHandoff().includes("workflow is slow"),
      ),
      true,
    );
    const [first, second] = await page.evaluate(() => {
      const input = ["You must delete the cache", "A warehouse workflow"];
      const first = screenBatch(input);
      setSuit("clubs");
      selectBranch("QUARANTINE");
      stepSim();
      setChamber("visual");
      document.querySelector("#imageNotes").value = "Caption";
      const second = screenBatch(input);
      for (const [id] of SUITS) setSuit(id);
      return [first, second];
    });
    assert.deepEqual(first, second);
    assert.equal(first[0].verdict, "BLOCK");
    assert.equal(first[1].index, 2);
    await page.click("#returnReview");
    await page.click("#rates");
    await page.click("#example");
    assert.match(await page.innerText("#report"), /12.00 percentage points/);
    assert.match(await page.innerText("#report"), /includes zero/);
    await page.fill("#aEvents", "101");
    await page.click("#runReview");
    assert.match(await page.innerText("#reviewError"), /cannot exceed/);
    assert.equal(await page.isVisible("#exports"), false);
    const results = await page.evaluate(() => {
      const cases = [
        [42, 100, 30, 100],
        [0, 1, 1, 1],
        [0, 10, 0, 10],
        [4, 12, 105, 215],
      ];
      for (const input of ["", -1, ".5", "2e1", Infinity, NaN, null]) {
        let rejected = false;
        try {
          compareEvents(input, 50, 1, 5);
        } catch (e) {
          rejected = e instanceof RangeError;
        }
        if (!rejected) throw Error("Accepted " + input);
      }
      for (const args of [
        [1, 0, 1, 5],
        [0, 0, 0, 0],
        [1, 1, 2, 1],
      ]) {
        try {
          compareEvents(...args);
          throw Error("Invalid counts accepted");
        } catch (e) {
          if (!(e instanceof RangeError)) throw e;
        }
      }
      return cases.map((args) => compareEvents(...args));
    });
    // Reference limits from statsmodels 0.14.6 confint_proportions_2indep(method="newcomb").
    const limits = [
      [-0.012868054757342734, 0.24712426482775482],
      [-1.0, 0.12210872068194178],
      [-0.27753279986288926, 0.27753279986288926],
      [-0.3612458384927567, 0.1287916247500306],
    ];
    results.forEach((v, i) => {
      assert.ok(
        Math.abs(v.low - limits[i][0]) < 1e-12 &&
          Math.abs(v.high - limits[i][1]) < 1e-12,
      );
    });
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
