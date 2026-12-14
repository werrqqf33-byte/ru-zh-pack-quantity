# RU–ZH Pack Quantity · 中俄包装件数校验

**How many supplier packs make one sale?** Compare a Russian listing with a Chinese supplier SKU. The tool shows the exact words it matched and flags uncertain quantities for review. No accounts, network calls or dependencies.

**[中文](#中文) · [Русский](#русский) · [JavaScript](#javascript)**

| Sales listing | Supplier SKU | Result |
| --- | --- | --- |
| `Фильтры, 10 шт.` | `白色 5片装` | 10 ÷ 5 = **2 packs** |
| `Стельки, 2 пары` | `一双装` | 4 ÷ 2 = **2 packs** |
| `Набор из 4 шт.` | `4件套` | **1 pack** |
| `3 шт.` | `2件套` | Review · cannot divide evenly |
| `10 шт.` | `300个/箱` | Review · carton count only |

**Try it offline** — Use **Code → Download ZIP**, extract the folder and open `index.html` in a modern browser. Keep `pack-quantity.js` next to it. Edit either field to recalculate. Switch between Chinese, Russian and English at the top.

## 中文

俄文商品标题写着「10 шт.」，中文供货规格写着「5片装」，卖出一份要买两包。程序会显示两边识别到的文字、换算后的件数和采购份数。双、对、пары 按每双两件计算。

点 **Code → Download ZIP**，解压后双击 **index.html**。输入一份销售商品的标题和一个供货规格，结果会自动更新。数据只在当前页面处理，无需登录店铺。

件数不明确、无法整除或需要超过 100 份时，请人工核对。起订量、整箱数量和单份包装可能不同。此工具只核对件数，不能确认两件商品是否同款。

## Русский

Сколько упаковок нужно купить у поставщика для одной продажи? Например, если в карточке указано «10 шт.», а у поставщика «5片装», нужны две упаковки. Одна пара считается за две штуки.

Нажмите **Code → Download ZIP**, распакуйте архив и откройте **index.html**. Введите название товара и вариант упаковки поставщика. Расчёт выполняется локально. Если количество неясно, деление даёт остаток или нужно больше 100 упаковок, проверьте данные вручную. Совпадение количества не гарантирует, что товары одинаковы.

## JavaScript

Use Node.js 18 or newer. Run the checks with `node --test pack-quantity.test.mjs`. No install step is needed.

```js
const { resolvePackQuantity, extractExplicitPackCountEvidence } = require("./pack-quantity.js");

const result = resolvePackQuantity("Фильтры, 10 шт.", "白色 5片装");
console.log(result.status, result.procurementQuantity); // multiplied 2
console.log(extractExplicitPackCountEvidence("2 пары")); // [{ count: 4, evidence: "2 пары" }]
```

| `status` | How to use the result |
| --- | --- |
| `matched` | One supplier pack has the stated sale quantity. |
| `multiplied` | Use `procurementQuantity` whole packs for one sale. |
| `ambiguous` | Review the original text. The value `0` is a review flag, never an order instruction. |

`sourcePackCount` and `skuPackCount` are piece counts. `sourceEvidence` and `skuEvidence` are normalized matches. The library returns a Chinese explanation in `reason`. The optional third argument defaults to `true` for strict checks. Pass `false` only if your data treats missing counts as one piece.

### Limits and feedback

This is a rule-based parser for short product labels. It recognizes common Russian, Chinese and English quantity expressions. Mixed bundles, dimensions, minimum orders and carton labels can be misleading. Review the matched words before purchasing. It never places an order.

For a missed case, open an issue with two **fictional or redacted** labels, the expected pack count and the actual result. Please omit account information, shop URLs and order data.

[MIT License](LICENSE)
