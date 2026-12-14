"use strict";

// Kept as a classic script so the demo also works directly from a local folder.
const MAX_PROCUREMENT_QUANTITY = 100;
const MAX_BATCH_ROWS = 100;
const MAX_CELL_LENGTH = 400;

const CHINESE_DIGITS = {
  零: 0,
  一: 1,
  二: 2,
  两: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
  八: 8,
  九: 9,
};

function parseCountNumber(value) {
  const normalized = value.normalize("NFKC").trim().toLowerCase();
  if (/^\d+$/.test(normalized)) {
    const number = Number(normalized);
    return number > 0 ? number : 0;
  }
  if (normalized === "十") return 10;
  const tenIndex = normalized.indexOf("十");
  if (tenIndex >= 0) {
    const left = normalized.slice(0, tenIndex);
    const right = normalized.slice(tenIndex + 1);
    const tens = left ? CHINESE_DIGITS[left] ?? 0 : 1;
    const ones = right ? CHINESE_DIGITS[right] ?? 0 : 0;
    const number = tens * 10 + ones;
    return number > 0 && number <= 100 ? number : 0;
  }
  return CHINESE_DIGITS[normalized] ?? 0;
}

function isMoqContext(text, index, length) {
  const context = text.slice(Math.max(0, index - 18), Math.min(text.length, index + length + 18));
  return /(?:起批|起订|混批|最低起订|min(?:imum)?\s*(?:order|qty|quantity)|\bmoq\b|минимал\p{L}*\s+заказ)/iu.test(context);
}

function collectPatternEvidence(text, pattern, group = 1) {
  const result = [];
  for (const match of text.matchAll(pattern)) {
    const count = parseCountNumber(match[group] || "");
    const start = match.index ?? 0;
    const before = text.slice(0, start);
    const after = text.slice(start + match[0].length);
    if (!count || isMoqContext(text, start, match[0].length)
      || /(?:装箱(?:量|数|规格)?|每箱(?:装|数量)?)\s*[:：]?\s*$/u.test(before)
      || /^\s*(?:\/\s*(?:箱|整箱|carton)|per\s+carton)/iu.test(after)) continue;
    result.push({ count, evidence: match[0].trim() });
  }
  return result;
}

/** Return normalized text matches and the number of pieces in each. */
function extractExplicitPackCountEvidence(value) {
  const text = String(value || "").normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
  if (!text) return [];
  const number = "(?<![\\d.\\-×–—])(\\d+|[一二两三四五六七八九十]{1,3})";
  const evidence = [
    ...collectPatternEvidence(
      text,
      new RegExp(`${number}\\s*(?:шт\\.?|штук[аи]?|пластыр(?:ь|и|я|ей)|упаков(?:ка|ки|ок)|таблет(?:ка|ки|ок)|pcs?|pieces?|items?|pairs?|пар(?:а|ы)?|предм(?:ет(?:ов|а)?)?|件|片|贴|个|只|支|条|卷|枚|粒|双|对)(?:\\s*(?:装|套装))?(?=$|[^\\p{L}\\p{N}])`, "giu"),
    ),
    ...collectPatternEvidence(
      text,
      new RegExp(`(?:набор|комплект|set|kit)\\s*(?:из|of)?\\s*${number}(?!\\s*(?:пар|pair|双|对))(?=$|[^\\p{L}\\p{N}])`, "giu"),
      1,
    ),
    ...collectPatternEvidence(
      text,
      new RegExp(`${number}\\s*(?:件套|个装|只装|片装|支装|枚装|粒装|一套)(?=$|[^\\p{L}\\p{N}])`, "giu"),
    ),
  ];
  for (const item of evidence) {
    if (/(?:双|对|pairs?|пар(?:а|ы)?)/iu.test(item.evidence)) item.count *= 2;
  }
  const seen = new Set();
  return evidence.filter((item) => {
    const key = `${item.count}|${item.evidence}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function summarizeCounts(evidence) {
  return Array.from(new Set(evidence.map((item) => item.count)));
}

/**
 * Compare a sales unit with a supplier pack. A zero recommendation means
 * manual review. Pass false only to assume one piece for an unstated count.
 */
function resolvePackQuantity(sourceText, skuText, requireSkuQuantity = true) {
  const sourceEvidenceRows = extractExplicitPackCountEvidence(sourceText);
  const skuEvidenceRows = extractExplicitPackCountEvidence(skuText);
  const sourceCounts = summarizeCounts(sourceEvidenceRows);
  const skuCounts = summarizeCounts(skuEvidenceRows);
  const sourceEvidence = sourceEvidenceRows.map((item) => item.evidence).join(" / ");
  const skuEvidence = skuEvidenceRows.map((item) => item.evidence).join(" / ");
  if ([...sourceCounts, ...skuCounts].some(count => !Number.isSafeInteger(count))) {
    return { sourcePackCount: 0, skuPackCount: 0, procurementQuantity: 0, status: "ambiguous", sourceEvidence, skuEvidence,
      reasonCode: "overflow",
      reason: `商品件数超过可准确计算的范围，请核实原文（来源商品：${sourceEvidence || "未标明"}，供货规格：${skuEvidence || "未标明"}）。` };
  }

  if (sourceCounts.length > 1 || skuCounts.length > 1) {
    return {
      sourcePackCount: sourceCounts[0] || 1,
      skuPackCount: skuCounts[0] || 1,
      procurementQuantity: 0,
      status: "ambiguous",
      sourceEvidence,
      skuEvidence,
      reasonCode: "several",
      reason: `来源商品销售数量或供货包装数量不唯一（来源商品：${sourceCounts.join("/") || "未标明"}，供货规格：${skuCounts.join("/") || "未标明"}）。`,
    };
  }

  const sourcePackCount = sourceCounts[0] || 1;
  const skuPackCount = skuCounts[0] || 1;
  const unclear = [sourceText, skuText].some(value =>
    /\d\s*[+×*xх–—~.,/-]\s*\d+\s*(?:шт|件|个|пар|pieces?|items?|pairs?|pcs?|双|只|片|对|支|条|卷|枚|粒|贴|таблет|пластыр|упаков|предм)|\d+\s*\+\s*\d+/iu.test(
      String(value || "").normalize("NFKC")
    )
  );
  if (requireSkuQuantity && (!sourceCounts.length || !skuCounts.length || unclear)) {
    return {
      sourcePackCount: sourceCounts[0] || 0,
      skuPackCount: skuCounts[0] || 0,
      procurementQuantity: 0,
      status: "ambiguous",
      sourceEvidence,
      skuEvidence,
      reasonCode: unclear ? "mixed" : !sourceCounts.length ? "noListing" : "noSupplier",
      reason: unclear
        ? "含组合、范围或小数，请核实每份的实际件数。"
        : !sourceCounts.length
          ? "销售规格没有明确的件数，请核实原文。"
          : '销售规格每单销售' + sourcePackCount + '件，供货规格尚未确认，请核实每份件数。',
    };
  }
  if (sourcePackCount % skuPackCount !== 0) {
    return {
      sourcePackCount,
      skuPackCount,
      procurementQuantity: 0,
      status: "ambiguous",
      sourceEvidence,
      skuEvidence,
      reasonCode: "remainder",
      reason: `来源商品每单销售${sourcePackCount}件，供货规格每份包含${skuPackCount}件，无法整数换算采购数量。`,
    };
  }

  const procurementQuantity = Math.max(1, sourcePackCount / skuPackCount);
  if (procurementQuantity > MAX_PROCUREMENT_QUANTITY) {
    return { sourcePackCount, skuPackCount, procurementQuantity: 0, status: "ambiguous", sourceEvidence, skuEvidence,
      reasonCode: "limit",
      reason: `来源商品每单销售${sourcePackCount}件，当前供货规格需采购${procurementQuantity}份，超过每单${MAX_PROCUREMENT_QUANTITY}份的核价范围，请核实包装或选择大包装规格。` };
  }
  return {
    sourcePackCount,
    skuPackCount,
    procurementQuantity,
    status: procurementQuantity > 1 ? "multiplied" : "matched",
    sourceEvidence,
    skuEvidence,
    reason: procurementQuantity > 1
      ? `来源商品每单销售${sourcePackCount}件，当前供货规格按每份${skuPackCount}件计，每单需采购${procurementQuantity}份。`
      : `来源商品与供货规格的销售数量一致（${sourcePackCount}件）。`,
  };
}

/**
 * Compare a two-column tab-separated paste with no header or quoted cells.
 * Keep the original spreadsheet line number when skipping empty rows.
 * Reject oversized input as a whole so partial results never look complete.
 */
function comparePackRows(value) {
  const input = String(value ?? "").replace(/\r\n?/g, "\n");
  if (input.length > MAX_BATCH_ROWS * (MAX_CELL_LENGTH * 2 + 3)) {
    throw new RangeError("batchSize");
  }
  const lines = input.split("\n");
  if (lines.at(-1) === "") lines.pop();
  if (lines.length > MAX_BATCH_ROWS) throw new RangeError("batchSize");
  // Spreadsheet applications quote cells containing tabs or newlines.
  // Splitting a multiline quoted value could manufacture valid-looking rows.
  if (/(?:^|[\n\t])[^\S\n\t]*"/u.test(input)) throw new SyntaxError("quotedCells");
  const rows = [];
  lines.forEach((line, index) => {
    if (!line.trim()) return;
    const cells = line.split("\t");
    const row = { line: index + 1, listing: "", supplier: "", error: "", result: null };
    if (cells.length !== 2) {
      row.error = "columns";
    } else if (cells.some(cell => cell.length > MAX_CELL_LENGTH)) {
      row.error = "cellLength";
    } else {
      [row.listing, row.supplier] = cells.map(cell => cell.trim());
      row.result = resolvePackQuantity(row.listing, row.supplier);
    }
    rows.push(row);
  });
  return rows;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { extractExplicitPackCountEvidence, resolvePackQuantity, comparePackRows };
}
