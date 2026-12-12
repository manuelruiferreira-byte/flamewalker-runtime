# THEON Analyst 1.0 preview

Open the existing theon-analyst.html entry. The app remains one HTML file, and both existing launcher frames resolve to it. Review text or compare two event rates. Use Advanced tools for the six existing panels, captions, files, modules, clocks, signature library, patches, export and manual AI handoffs. The text reviewer optionally transfers a draft to Advanced. Another draft or existing Hearts notes prompt for confirmation. Camera access is unnecessary.

## Interpretation

- English patterns identify excerpts and zero-based UTF-16 offsets in the trimmed text. No external lookup or factual verification occurs. Negative statements, quoted language, multilingual and adversarial inputs can be misclassified. Test plans are suggestions selected by domain heuristics. No test is executed by generating a plan.
- For two independent binomial groups enter events and totals, once per person, under the same outcome definition. Calculation is A minus B. The chart and explanation use percentage points. JSON uses proportions and includes the raw counts and assumptions. The example is fictional. Invalid, missing, fractional or impossible counts fail closed.
- The 95% confidence interval uses Newcombe method 10 with uncorrected Wilson limits. For rates p and q, subtract hypot(p − lowerA, upperB − q) from p − q for the lower bound. Add hypot(upperA − p, q − lowerB) for the upper. This is a frequentist procedure with approximate coverage. It does not estimate a probability of truth or correct for confounding, attrition, repeated looks or multiple comparisons. Do not apply to paired, clustered, weighted, time-to-event or continuous data.
- Reference is Newcombe RG, Statistics in Medicine 1998, 17, 873–890, “Interval estimation for the difference between independent proportions: comparison of eleven methods.” Benchmark against statsmodels 0.14.6 confint_proportions_2indep with method newcomb, compare diff and alpha 0.05. All 1,936 combinations of nA,nB from 1 through 8 and 0 through n events, plus 1,000 seeded comparisons up to 100,000 per group, agreed to 1e-12 absolute tolerance. The checked-in suite contains four reference cases.

## Compatibility

The review packet type is theon_v100_review_packet. Local confidence and evidence tier are null. Consumers must handle missing calibration. Conflict language is a cue, never an established contradiction. Clock geometry, coherence, risk and integrity are heuristic simulation fields. New analyses and batches use the ACTIVE baseline at tick zero. Local triage no longer issues PASS or authorizes downstream use. REVIEW, QUARANTINE and BLOCK are prompts for human review, never execution permission. Batch sorting by simulated integrity is opt-in. Existing local storage keys remain unchanged.

The basic screen uses memory, and copying reports includes user-entered text or counts. Advanced tools may save signatures, configuration and patch rollback snapshots locally. External AI handoffs are manual. Inspect the clipboard contents before sharing. The application cannot assess sensitive input safety.

## Verification and optional Android build

From the repository root install the locked dev dependencies with npm ci. Use a Playwright Chromium installation or set CHROMIUM to a browser executable. Run:

    node --test Jester-Intelligence/ACED-Lifestyle/theon-review.test.mjs

The companion Android shell in ../THEON-Analyst-App/android embeds the identical HTML, uses Android System WebView and requests no manifest permissions. Use a recent WebView. File selection and JSON export use the OS document picker. AI model links open an external browser. The app has separate local storage from your browser. Use SDK 35 and a JDK with the jdk.compiler module. Set ANDROID_JAR, BUILD_TOOLS, KEY_DIR and optionally OUT_DIR. Run android/build.sh from that directory with a private PKCS12 preview.p12 (alias theon) and its pass file under KEY_DIR outside the checkout. Never put signing keys in the repository. No store upload or physical Android verification is implied.
