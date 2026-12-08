// 火山方舟 Volcengine Ark: the official 模型价格 doc is public as markdown
// (https://docs.volcengine.com/docs/zh/ark/model-pricing.md, the LlmsMdUrl of
// https://www.volcengine.com/docs/82379/1544106), no API key. The table lists
// short model names (doubao-seed-2.1-pro, "deepseek-v4-pro 正式版"), not the
// dated Model IDs the API takes, so rows are matched to existing local IDs and
// never create new models.
import { fetchText, markdownTables, priceCell } from "../parse.js";
import type { CnPrice, CnPriceTier, CnRemoteModel, CnSyncProvider } from "../types.js";

const SOURCE = "https://docs.volcengine.com/docs/zh/ark/model-pricing.md";
const PAGE = "https://www.volcengine.com/docs/82379/1544106";

export interface VolcRow {
  name: string;
  condition: string;
  input?: number;
  output?: number;
  cache_read?: number;
}

const col = (header: string[], re: RegExp) => header.findIndex((h) => re.test(h));

/** Header cell without spaces and brackets: "<br>输入<br>（非音频）<br>元/M token" and "输入 非音频 元/M token" → "输入非音频元/Mtoken". */
const compact = (h: string) => h.replace(/[\s（）()]/g, "");

/** The non-audio price column of a kind ("输入" / "缓存命中"), however the doc brackets or spaces 非音频; a table with no audio split takes the plain column. */
function textColumn(header: string[], kind: string) {
  const cells = header.map(compact);
  const nonAudio = cells.findIndex((h) => h.startsWith(`${kind}非音频`));
  if (nonAudio >= 0) return nonAudio;
  return cells.findIndex((h) => h.startsWith(kind) && !h.includes("音频"));
}

/** Rows of the 大语言模型 › 在线推理（常规） table. Throws when the table is there but its price columns can't be found, so a header change is named in the error. */
export function volcRows(md: string): VolcRow[] {
  const table = markdownTables(md).find(
    (t) => t.headings.some((h) => /大语言模型/.test(h)) && t.headings.some((h) => /^在线推理\s*[（(]\s*常规\s*[)）]$/.test(h)) && col(t.header, /模型名称/) >= 0,
  );
  if (table === undefined) return [];
  const h = table.header;
  const name = col(h, /模型名称/);
  const cond = col(h, /条件/);
  const input = textColumn(h, "输入");
  const cache = textColumn(h, "缓存命中");
  const output = h.map(compact).findIndex((c) => c.startsWith("输出"));
  if (input < 0 || output < 0) throw new Error(`火山方舟: 在线推理（常规） table has no 输入(非音频)/输出 column — header changed: ${JSON.stringify(h)}`);
  return table.rows.map((r) => ({
    name: r[name]!,
    condition: cond >= 0 ? r[cond] ?? "" : "",
    input: priceCell(r[input]),
    output: priceCell(r[output]),
    cache_read: cache >= 0 ? priceCell(r[cache]) : undefined,
  }));
}

/** The price doc markdown with the LLM section and at least one later top-level section (so the LLM tables are not cut off). */
export function looksComplete(md: string) {
  const llm = md.search(/^#\s+大语言模型\s*$/m);
  return llm >= 0 && /^#\s+\S/m.test(md.slice(llm + 1).replace(/^#\s+大语言模型.*$/m, ""));
}

const VARIANT: Record<string, string> = { 正式版: "ga", 经济版: "economy", 预览版: "preview" };

/** "deepseek-v4-pro 正式版" / "DeepSeek-V4-Pro正式版" → "deepseek-v4-pro-ga"; "doubao-seed-2.1-pro" → "doubao-seed-2-1-pro". */
export function volcKey(name: string) {
  const spaced = name.trim().replace(new RegExp(`\\s*(${Object.keys(VARIANT).join("|")})`, "g"), " $1");
  const [base, ...rest] = spaced.trim().split(/\s+/);
  const suffix = rest.map((r) => VARIANT[r] ?? r).join("-");
  return [base!.toLowerCase().replace(/\./g, "-"), suffix].filter(Boolean).join("-");
}

const stripDate = (id: string) => id.toLowerCase().replace(/-\d{6}$/, "");

function bandWhen(condition: string) {
  const m = condition.match(/([[(])\s*(\d+)\s*,\s*(\d+)\s*]/);
  if (!m) return condition;
  return m[2] === "0" ? `input<=${m[3]}k` : `${m[2]}k<input<=${m[3]}k`;
}

export const volcengine = {
  id: "volcengine",
  name: "火山方舟",
  researchFile: "volcengine.json",
  catalogProvider: "volcengine",
  sources: [PAGE],
  createNew: false,
  minModels: 8,
  coverage: [
    "人民币价格：大语言模型「在线推理（常规）」表的输入(非音频)/输出/缓存命中(非音频)（元/百万 tokens），按输入长度分档与高峰/空闲时段写 tiers",
    "价格表只有短名（如 doubao-seed-2.1-pro），按名称对应到已有的带日期 Model ID；对不上的只进 issue，不新建模型",
    "不含：上下文与最大输出、模态、能力、思考参数、低延迟/低优/批量价格",
  ],
  async fetchModels() {
    // An anti-bot page or a cut-off body comes back as HTTP 200 too: refetch a
    // few times, then fail naming the fetch (not the layout) as the cause.
    let text = "";
    for (let attempt = 1; attempt <= 3; attempt++) {
      text = await fetchText(SOURCE);
      if (looksComplete(text)) return text;
      if (attempt < 3) await Bun.sleep(5000 * attempt);
    }
    throw new Error(`火山方舟: ${SOURCE} did not return the full price doc after 3 tries (${text.length} chars, starts ${JSON.stringify(text.slice(0, 80))}) — blocked or truncated`);
  },
  parseModels(raw) {
    const byName = new Map<string, VolcRow[]>();
    for (const row of volcRows(String(raw))) byName.set(row.name, [...(byName.get(row.name) ?? []), row]);
    return [...byName.values()];
  },
  translateModel(rows: VolcRow[]): CnRemoteModel | undefined {
    const priced = rows.filter((r) => r.input !== undefined && r.output !== undefined);
    if (priced.length === 0) return undefined;
    const time = priced.some((r) => /高峰|空闲/.test(r.condition));
    let main = priced[0]!;
    let tiers: CnPriceTier[] = [];
    let offPeak: string | undefined;
    if (time) {
      main = priced.find((r) => /高峰/.test(r.condition)) ?? main;
      tiers = priced.map((r) => ({ when: r.condition, input: r.input, output: r.output, cache_read: r.cache_read }));
      const off = priced.find((r) => /空闲/.test(r.condition));
      if (off) offPeak = `空闲时段 输入¥${off.input}/输出¥${off.output}${off.cache_read !== undefined ? `/缓存¥${off.cache_read}` : ""}；高峰/空闲时段划分见官方价格页；主字段为高峰价`;
    } else if (priced.length > 1) {
      tiers = priced.map((r) => ({ when: bandWhen(r.condition), input: r.input, output: r.output, cache_read: r.cache_read }));
    }
    const price: CnPrice = { input: main.input, output: main.output, cache_read: main.cache_read, tiers: tiers.length > 1 ? tiers : undefined, off_peak: offPeak };
    return { id: volcKey(rows[0]!.name), name: rows[0]!.name, price_cny: price };
  },
  resolveLocalID(model, localIDs) {
    const key = model.id;
    const exact = localIDs.filter((id) => stripDate(id) === key);
    if (exact.length > 0) return exact[0];
    const prefix = [...new Set(localIDs.filter((id) => stripDate(id).startsWith(`${key}-`)).map(stripDate))];
    if (prefix.length === 1) return localIDs.find((id) => stripDate(id) === prefix[0]);
    return undefined;
  },
} satisfies CnSyncProvider<VolcRow[]>;
