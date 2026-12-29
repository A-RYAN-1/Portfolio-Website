const test = require("node:test");
const assert = require("node:assert");
const { parseHash, buildHash } = require("../assets/js/tab-hash.js");

test("each tab hash opens that tab", () => {
  for (const tab of ["about", "resume", "open-source", "projects", "blog", "contact"]) {
    assert.deepStrictEqual(parseHash("#" + tab), { tab, category: "all" });
  }
});

test("hashes are case-insensitive and work without the leading #", () => {
  assert.strictEqual(parseHash("#Resume").tab, "resume");
  assert.strictEqual(parseHash("blog").tab, "blog");
  assert.strictEqual(parseHash("#Open-Source").tab, "open-source");
});

test("empty and unknown hashes fall back to About", () => {
  for (const hash of ["", "#", "#nope", "#projects-nope", "#portfolio-nope", "#projects-open-source", undefined]) {
    assert.deepStrictEqual(parseHash(hash), { tab: "about", category: "all" });
  }
});

test("projects hashes carry a filter", () => {
  assert.deepStrictEqual(parseHash("#projects-developer-tools"), { tab: "projects", category: "developer tools" });
  assert.deepStrictEqual(parseHash("#projects-backend-and-systems"), { tab: "projects", category: "backend and systems" });
  assert.deepStrictEqual(parseHash("#projects-products"), { tab: "projects", category: "products" });
});

test("links shared before the split still land on the right tab", () => {
  assert.deepStrictEqual(parseHash("#portfolio"), { tab: "projects", category: "all" });
  assert.deepStrictEqual(parseHash("#portfolio-open-source"), { tab: "open-source", category: "all" });
  assert.deepStrictEqual(parseHash("#portfolio-web-development"), { tab: "projects", category: "products" });
  assert.deepStrictEqual(parseHash("#portfolio-libraries"), { tab: "projects", category: "developer tools" });
});

test("buildHash is the inverse of parseHash", () => {
  assert.strictEqual(buildHash("resume", "all"), "#resume");
  assert.strictEqual(buildHash("projects", "all"), "#projects");
  assert.strictEqual(buildHash("projects", "products"), "#projects-products");
  assert.strictEqual(buildHash("open-source", "products"), "#open-source");
  assert.strictEqual(buildHash("blog", "products"), "#blog");
  for (const hash of ["#about", "#open-source", "#projects", "#projects-products", "#projects-developer-tools"]) {
    const { tab, category } = parseHash(hash);
    assert.strictEqual(buildHash(tab, category), hash);
  }
});

test("the AI filter has its own address and the old one still opens it", () => {
  assert.equal(buildHash("projects", "ai and agents"), "#projects-ai-and-agents");
  assert.deepEqual(parseHash("#projects-ai-ml"), { tab: "projects", category: "ai and agents" });
});
