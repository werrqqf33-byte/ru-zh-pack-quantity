import assert from "node:assert/strict";
import pack from "./pack-quantity.js";

const { extractExplicitPackCountEvidence, resolvePackQuantity } = pack;

assert.deepEqual(extractExplicitPackCountEvidence("2 шт. Большие коробки").map((item) => item.count), [2]);
assert.equal(resolvePackQuantity("2 шт. Большие коробки", "灰色 100*50*25【特大号】", false).procurementQuantity, 2);
assert.equal(resolvePackQuantity("2 шт. Большие коробки", "灰色2件套 100*50*25").procurementQuantity, 1);
assert.equal(resolvePackQuantity("餐盘2件套", "两个装").procurementQuantity, 1);
assert.equal(resolvePackQuantity("袜子4双装", "一对").procurementQuantity, 4);
assert.equal(resolvePackQuantity("4 pairs", "2双装").procurementQuantity, 2);
assert.equal(resolvePackQuantity("125L 收纳箱 34x27x2.5cm", "灰色 100*50*25", false).procurementQuantity, 1);
assert.equal(extractExplicitPackCountEvidence("¥7.9 2件起批").length, 0);
assert.equal(resolvePackQuantity("3 шт.", "2件套").status, "ambiguous");

assert.equal(resolvePackQuantity("10 шт.", "10贴/盒", true).procurementQuantity, 1);
assert.equal(resolvePackQuantity("40 пластырей", "透骨贴黄盒", true).status, "ambiguous");
assert.equal(resolvePackQuantity("6 упаковок, 12 пластырей", "一盒装", true).status, "ambiguous");
assert.equal(resolvePackQuantity("100 шт.", "100+20活扣尼龙扎带", true).status, "ambiguous");
assert.equal(resolvePackQuantity("70 шт.", "", true).procurementQuantity, 0);
assert.equal(resolvePackQuantity("Стельки, 2 шт.", "", true).procurementQuantity, 0);
assert.equal(resolvePackQuantity("100 шт.", "水龙头过滤棉【20个装+2个绑带】", true).procurementQuantity, 5);
assert.equal(resolvePackQuantity("70 шт.", "水龙头过滤棉【20个装+2个绑带】", true).status, "ambiguous");
assert.equal(resolvePackQuantity("Стельки 1 пара", "2只装", true).procurementQuantity, 1);
assert.equal(resolvePackQuantity("Стельки 2 пары", "一对", true).procurementQuantity, 2);
assert.equal(resolvePackQuantity("Стельки 5 пар", "一对", true).procurementQuantity, 5);
assert.equal(resolvePackQuantity("101 шт.", "101片装", true).procurementQuantity, 1);
assert.equal(resolvePackQuantity("200 шт.", "100片装", true).procurementQuantity, 2);
assert.equal(resolvePackQuantity("200 шт.", "1片装", true).status, "ambiguous");
assert.equal(resolvePackQuantity("999999999999999999999 шт.", "1片装", true).status, "ambiguous");
assert.equal(resolvePackQuantity("1 шт.", "14寸300/箱", true).status, "ambiguous");
assert.equal(resolvePackQuantity("1 шт.", "1个装，300个/箱", true).procurementQuantity, 1);
assert.deepEqual(extractExplicitPackCountEvidence("装箱量：300个"), []);
assert.match(resolvePackQuantity("2 шт.", "", true).reason, /每单销售2件.*规格尚未确认/);

// Strict mode is the default for standalone use.
for (const [listing, supplier] of [
  ["4 шт.", "2件套"], ["2 пары", "一双装"], ["Набор из 4 шт.", "2只装"],
  ["4 pieces", "２件套"], ["Набор из 2 пар", "一对"], ["十个装", "五个装"]
]) {
  const result = resolvePackQuantity(listing, supplier);
  assert.equal(result.status, "multiplied", listing);
  assert.equal(result.procurementQuantity, 2, listing);
}
for (const [listing, supplier] of [
  ["2 шт.", "灰色"], ["", "1件套"], ["", ""], ["3 шт.", "2件套"],
  ["2.5 шт.", "1件套"], ["4 шт.", "1-2件套"], ["2 шт.", "2件起订"],
  ["Минимальный заказ 4 шт.", "2件套"], ["3 шт.", "300个/箱"],
  ["4 шт.", "2个装 3件套"], ["10 шт.", "2+3件套"], ["0 шт.", "1件套"]
]) {
  const result = resolvePackQuantity(listing, supplier);
  assert.equal(result.status, "ambiguous", listing + " / " + supplier);
  assert.equal(result.procurementQuantity, 0);
}
assert.equal(resolvePackQuantity("100 шт.", "1件套").procurementQuantity, 100);
assert.equal(resolvePackQuantity("101 шт.", "1件套").status, "ambiguous");
console.log("Pack quantity checks passed.");

const { comparePackRows } = pack;
const rows = comparePackRows("Фильтры, 10 шт.\t5片装\r\n\r\nСтельки, 2 пары\t一双装\r\n3 шт.\t2件套\r\n");
assert.deepEqual(rows.map(row => [row.line, row.result.procurementQuantity]), [[1, 2], [3, 2], [4, 0]]);
assert.equal(rows[2].result.reasonCode, "remainder");
assert.deepEqual(comparePackRows("\r\n\t\n"), []);
assert.equal(comparePackRows("4 шт.,2件套")[0].error, "columns");
assert.equal(comparePackRows("4 шт.\t2件套\t二件装")[0].error, "columns");
assert.equal(comparePackRows("2 шт.\t")[0].result.reasonCode, "noSupplier");
assert.equal(comparePackRows("\t2件套")[0].result.reasonCode, "noListing");
assert.equal(comparePackRows("2 шт.\t" + "2".repeat(401))[0].error, "cellLength");
assert.equal(comparePackRows("2 шт.\t1件套\n".repeat(100)).length, 100);
assert.throws(() => comparePackRows("2 шт.\t1件套\n".repeat(101)), /batchSize/);
assert.throws(() => comparePackRows("x".repeat(80301)), /batchSize/);
assert.throws(() => comparePackRows('4 шт.\t"2件套\n6 шт.\t3件套"\n'), /quotedCells/);
for (const listing of ["1/2 шт.", "2*5 пар", "3＋2 шт.", "３．５ pairs", "2 x 4 items"]) {
  const result = resolvePackQuantity(listing, "1件套");
  assert.equal(result.status, "ambiguous", listing);
  assert.equal(result.procurementQuantity, 0);
}
console.log("Batch quantity checks passed.");
