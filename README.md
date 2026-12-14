# RU–ZH Pack Quantity · 中俄包装件数校验

俄文商品卖 10 片，中文供货规格是 5 片装，采购时要选 **2 包**。单条核对或从表格批量粘贴，有歧义的行会单独标出。

**[在线试用 · Live demo](https://werrqqf33-byte.github.io/ru-zh-pack-quantity/)**　**[下载 ZIP · Download](https://github.com/werrqqf33-byte/ru-zh-pack-quantity/archive/refs/heads/main.zip)**　[报告问题](https://github.com/werrqqf33-byte/ru-zh-pack-quantity/issues/new?title=%5B%E9%97%AE%E9%A2%98%5D%20%E4%BB%B6%E6%95%B0%E6%A0%B8%E5%AF%B9%20%C2%B7%20&body=%E5%85%AC%E5%BC%80%E7%95%99%E8%A8%80%EF%BC%8C%E8%AF%B7%E5%8F%AA%E7%94%A8%E8%99%9A%E6%9E%84%E7%A4%BA%E4%BE%8B%EF%BC%8C%E4%B8%8D%E8%A6%81%E9%99%84%E7%A7%81%E4%BA%BA%E4%BF%A1%E6%81%AF%E6%88%96%E6%96%87%E4%BB%B6%E3%80%82%0A%0A%E7%B3%BB%E7%BB%9F%E5%92%8C%E6%B5%8F%E8%A7%88%E5%99%A8%E7%89%88%E6%9C%AC%20/%20Environment%0A%0A%E5%A4%8D%E7%8E%B0%E6%AD%A5%E9%AA%A4%EF%BC%88%E8%99%9A%E6%9E%84%E8%BE%93%E5%85%A5%EF%BC%89%20/%20Steps%0A%0A%E9%A2%84%E6%9C%9F%E7%BB%93%E6%9E%9C%20/%20Expected%0A%0A%E5%AE%9E%E9%99%85%E7%BB%93%E6%9E%9C%20/%20Actual%0A)　[提个建议](https://github.com/werrqqf33-byte/ru-zh-pack-quantity/issues/new?title=%5B%E5%BB%BA%E8%AE%AE%5D%20%E4%BB%B6%E6%95%B0%E6%A0%B8%E5%AF%B9%20%C2%B7%20&body=%E5%85%AC%E5%BC%80%E7%95%99%E8%A8%80%EF%BC%8C%E8%AF%B7%E5%8F%AA%E7%94%A8%E8%99%9A%E6%9E%84%E7%A4%BA%E4%BE%8B%EF%BC%8C%E4%B8%8D%E8%A6%81%E9%99%84%E7%A7%81%E4%BA%BA%E4%BF%A1%E6%81%AF%E6%88%96%E6%96%87%E4%BB%B6%E3%80%82%0A%0A%E6%88%91%E6%83%B3%E5%AE%8C%E6%88%90%E7%9A%84%E4%BB%BB%E5%8A%A1%20/%20Task%0A%0A%E7%8E%B0%E5%9C%A8%E5%8D%A1%E5%9C%A8%E5%93%AA%E4%B8%80%E6%AD%A5%20/%20Difficulty%0A%0A%E5%B8%8C%E6%9C%9B%E7%9C%8B%E5%88%B0%E7%9A%84%E7%BB%93%E6%9E%9C%20/%20Desired%20result%0A)　[全部讨论 · Issues](https://github.com/werrqqf33-byte/ru-zh-pack-quantity/issues)

解压整个文件夹，双击 **`index.html`**。无需登录或安装，支持中文、俄文和英文。

**在线演示**　试试「双数换算」，再切到「批量核对」，筛出需要复核的两行。网页托管在 GitHub Pages，请只用虚构资料。

![单条核对，10 件除以每包 5 件，需要 2 包](packs.png)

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

### 一次检查两列商品

点击「批量核对」→「载入示例」→「只看待核对」。示例中有 5 行，3 行能换算，另 2 行需要人工确认。第 4 行无法整除，第 5 行只给了装箱量。

![批量核对示例，表格逐行显示采购量或待核对原因](packs-table.png)

从表格复制相邻两列，左边是销售标题，右边是供货规格。不要复制表头。每行一组，用制表符分隔，每次至多 100 行、每格 400 字。请先去掉单元格内的换行、制表符和外层双引号。筛选后仍保留粘贴时的行号。

发现误判？请在上方「报告问题」中写两条**虚构**规格、预期包数和实际结果。请勿粘贴订单、店铺链接或采购表。

## Русский

Сколько упаковок нужно купить у поставщика для одной продажи? Например, если в карточке указано «10 шт.», а у поставщика «5片装», нужны две упаковки. Одна пара считается за две штуки.

Нажмите **Code → Download ZIP**, распакуйте архив и откройте **index.html**. Введите название товара и вариант упаковки поставщика. Расчёт выполняется локально. Если количество неясно, деление даёт остаток или нужно больше 100 упаковок, проверьте данные вручную. Совпадение количества не гарантирует, что товары одинаковы.

Для пакетной проверки выберите «Загрузить пример» в режиме проверки таблицы. Скопируйте два столбца без заголовков из электронной таблицы. Слева укажите товар, справа — упаковку поставщика. До 100 строк за раз. Кнопка «Только на проверку» покажет спорные строки.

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

### Spreadsheet input

Paste up to 100 tab-separated rows without a header, listing first and supplier pack second. Each cell is limited to 400 UTF-16 code units. Blank lines are skipped. Quoted cells or an oversized batch reject the paste. A row with the wrong number of columns or an overlong cell has an `error` and a null `result`. Check both the error and the result status.

```js
const { comparePackRows } = require("./pack-quantity.js");
const rows = comparePackRows("10 шт.\t5片装\n3 шт.\t2件套");
for (const { line, error, result } of rows) {
  console.log(line, error || result.status); // 1 multiplied, 2 ambiguous
}
```

### Limits and feedback

This is a rule-based parser for short product labels. It recognizes common Russian, Chinese and English quantity expressions. Mixed bundles, dimensions, minimum orders and carton labels can be misleading. Review the matched words before purchasing. It never places an order.

For a missed case, open an issue with two **fictional or redacted** labels, the expected pack count and the actual result. Please omit account information, shop URLs and order data.

[MIT License](LICENSE)
