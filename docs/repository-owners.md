# 新歸檔程式庫的坑主查證

這批 122 個程式庫歸入 118 個專案。依[專案清單](../data/projects.csv)的坑主欄慣例，收錄有署名的發起人、作者、團隊，以及有具體開發和維護紀錄的歷史維護者。下表保留各自的角色，無法據此判定目前的聯絡人。

只看到貢獻次數、單次匯入、著作權聲明或局部協作時，保留原值 `g0v`。共筆和社群討論也可用來核對專案範圍，個人角色以各列說明為準。

## 有署名或本人說明（20 個）

| 專案 | 坑主欄 | 依據 | 來源 |
| --- | --- | --- | --- |
| [立委表決結果產生器 ly-vote](https://github.com/g0v/ly-vote) | clkao、tkirby | README 分別註明原始構想與初版實作。 | [README](https://github.com/g0v/ly-vote#readme)、[提交](https://github.com/g0v/ly-vote/commits/master/) |
| [twlaw 台灣法規資料](https://github.com/g0v/twlaw) | victorhsieh | 專案資料的 author 明列帳號，與主要開發紀錄一致。 | [g0v.json](https://github.com/g0v/twlaw/blob/master/g0v.json)、[提交](https://github.com/g0v/twlaw/commits/master/) |
| [Encoding Mashup 字碼查詢](https://github.com/g0v/encoding-mashup-server) | favonia、MnO2、miaout17 | Cabal 設定列出三位維護者，拼法依授權檔和 GitHub 帳號。 | [encoding-mashup-server.cabal](https://github.com/g0v/encoding-mashup-server/blob/new-server/encoding-mashup-server.cabal)、[LICENSE](https://github.com/g0v/encoding-mashup-server/blob/new-server/LICENSE)、[提交](https://github.com/g0v/encoding-mashup-server/commits/new-server/) |
| [立法院網站輔助擴充套件](https://github.com/g0v/ly-crx) | clkao | 套件作者 Chia-liang Kao，對照初版實作。 | [package.json](https://github.com/g0v/ly-crx/blob/master/package.json)、[提交](https://github.com/g0v/ly-crx/commits/master/) |
| [綠盟選區立委與核電立場](https://github.com/g0v/gcaa-legislator-vs-nuke-ui-design) | ETBlue、ttcat | README 列兩位聯絡窗口，分別主責設計與專案規劃，兩人均參與開發。 | [README](https://github.com/g0v/gcaa-legislator-vs-nuke-ui-design#readme)、[提交1](https://github.com/g0v/gcaa-legislator-vs-nuke-ui-design/commits/master/)、[提交2](https://github.com/g0v/callnow/commits/master/) |
| [世界奇觀 WorldWonder](https://github.com/g0v/ww-simulation) | littleq0903、snowmantw、hychen | README「伐木工」列出三名成員，均參與實作，按原始團隊列入。 | [README](https://github.com/g0v/ww-simulation#readme)、[提交1](https://github.com/g0v/ww-simulation/commits/gh-pages/)、[提交2](https://github.com/g0v/worldwonder/commits/master/) |
| [GrabeJS 網頁擷取工具](https://github.com/g0v/grabejs) | jimyhuang | 套件列 Jimmy Huang 及其原始程式庫，與開發紀錄一致。 | [package.json](https://github.com/g0v/grabejs/blob/master/package.json)、[提交](https://github.com/g0v/grabejs/commits/master/) |
| [Posland 地址與地號座標查詢](https://github.com/g0v/posland) | jimyhuang | 套件列 Jimmy Huang，對照程式庫初版及後續開發。 | [package.json](https://github.com/g0v/posland/blob/master/package.json)、[提交](https://github.com/g0v/posland/commits/master/) |
| [沃草 We the People](https://github.com/g0v/askkk) | 沃草 | README 記載沃草於 2014 年推出網站，之後將程式碼捐給 g0v。 | [README](https://github.com/g0v/askkk#readme)、[提交](https://github.com/g0v/askkk/commits/g0v/) |
| [We are g0v 封面產生器](https://github.com/g0v/we-are-g0v) | yhsiang | 套件作者 Yuanhsiang Cheng，對照封面工具的開發紀錄。 | [package.json](https://github.com/g0v/we-are-g0v/blob/master/package.json)、[提交](https://github.com/g0v/we-are-g0v/commits/master/) |
| [血液庫存資料介面](https://github.com/g0v/blood) | yurenju | 套件列 Yuren Ju，對照服務實作與部署紀錄。 | [package.json](https://github.com/g0v/blood/blob/master/package.json)、[提交](https://github.com/g0v/blood/commits/master/) |
| [狗問名客博資料集](https://github.com/g0v/moedict-data-gieumunmiang) | audreyt | README 署名唐鳳轉檔與重新編排，徐兆泉提供原始資料。 | [README](https://github.com/g0v/moedict-data-gieumunmiang#readme)、[提交](https://github.com/g0v/moedict-data-gieumunmiang/commits/master/) |
| [BattleDash 獎助金與黑客松儀表板](https://github.com/g0v/battledash) | zbryikt | 套件作者 Kirby Wu，對照儀表板開發紀錄。 | [package.json](https://github.com/g0v/battledash/blob/master/package.json)、[提交](https://github.com/g0v/battledash/commits/master/) |
| [Contribar 貢獻者列表](https://github.com/g0v/contribar) | zbryikt | 套件直接列出作者帳號。 | [package.json](https://github.com/g0v/contribar/blob/master/package.json)、[提交](https://github.com/g0v/contribar/commits/master/) |
| [揪己家 Jo Jitsi Plus](https://github.com/g0v/jitsi-screen) | ronnywang、SeanGau | 共筆指出前身由 ronnywang 開發，SeanGau 參與程式與設計並持續維護。README 另列 Tmonk 參與程式、Lou 參與設計。 | [README](https://github.com/g0v/jitsi-screen#readme)、[共筆](https://g0v.hackmd.io/-AG6QARjQPOhkKAyjzPt2Q)、[共筆](https://g0v.hackmd.io/2SfDtjEDRKaCnV0emPtQJA)、[提交](https://github.com/g0v/jitsi-screen/commits/gh-pages/) |
| [g0v 大松提案字幕集](https://github.com/g0v/g0v-proposal-text) | ronnywang | 本人發表成果，說明自己製作歷屆大松字幕並提供程式庫。 | [社群討論](https://g0v-slack-archive.g0v.ronny.tw/index/channel/C02G2SXKX/2023-04)、[提交](https://github.com/g0v/g0v-proposal-text/commits/main/) |
| [g0v 短網址服務](https://github.com/g0v/s.g0v.tw) | ronnywang | 短網址網域設定指定維護者。 | [網域設定](https://github.com/g0v/domain/blob/master/g0v.tw/s.g0v.tw.json)、[提交](https://github.com/g0v/s.g0v.tw/commits/main/) |
| [g0v API](https://github.com/g0v/api.g0v.tw) | ronnywang | API 網域設定指定維護者。 | [網域設定](https://github.com/g0v/domain/blob/master/g0v.tw/api.g0v.tw.json)、[提交](https://github.com/g0v/api.g0v.tw/commits/main/) |
| [普發現金網站辨識提醒](https://github.com/g0v/10000.g0v.tw) | ronnywang | 提醒網站的網域設定指定維護者。 | [網域設定](https://github.com/g0v/domain/blob/master/g0v.tw/10000.g0v.tw.json)、[提交](https://github.com/g0v/10000.g0v.tw/commits/main/) |
| [民主富二代補課小站](https://github.com/g0v/booko) | ipa | 專案介紹指明由 ipa 發起，網域設定也列為維護者。 | [共筆](https://g0v.hackmd.io/m0Inw_Z_SiaclxdL5majZQ)、[網域設定](https://github.com/g0v/domain/blob/master/g0v.tw/booko.g0v.tw.json)、[提交](https://github.com/g0v/booko/commits/main/) |

## 依實作與維護紀錄列入（53 個）

| 專案 | 坑主欄 | 依據 | 來源 |
| --- | --- | --- | --- |
| [中華郵政郵遞區號資料](https://github.com/g0v/p0st-data) | gugod | 匯入郵遞區號、處理資料並持續更新。 | [提交](https://github.com/g0v/p0st-data/commits/master/) |
| [格納庫 Kakunoko](https://github.com/g0v/kakunoko) | virus-warnning | 建立專案，接續處理表格辨識問題與統計方法。 | [提交](https://github.com/g0v/kakunoko/commits/master/) |
| [Hanconvert 中文編碼轉換服務](https://github.com/g0v/hanconvert) | gugod | 建立轉碼應用程式，後續維護安裝與版本發布。 | [提交](https://github.com/g0v/hanconvert/commits/master/) |
| [原能會核電與輻射資料處理](https://github.com/g0v/aec-process) | gugod | 實作資料下載、轉換及多種輸出格式。 | [提交](https://github.com/g0v/aec-process/commits/master/) |
| [URLShot 網頁截圖服務](https://github.com/g0v/urlshot) | gugod | 建置截圖伺服器，後續修訂實作。 | [提交](https://github.com/g0v/urlshot/commits/master/) |
| [總統府公報與行程資料](https://github.com/g0v/president-process) | louisom | 建立程式庫、維護內容並合併變更。 | [提交](https://github.com/g0v/president-process/commits/master/) |
| [News Planet 新聞星球](https://github.com/g0v/newsplanet) | jimyhuang | 製作網頁並迭代搜尋功能與多個版本。 | [提交](https://github.com/g0v/newsplanet/commits/gh-pages/) |
| [Semantic UI 實驗場](https://github.com/g0v/semantic-ui-experiment) | ETBlue | 建立介面實驗，陸續調整搜尋、標籤與版面。 | [提交](https://github.com/g0v/semantic-ui-experiment/commits/gh-pages/) |
| [法案別名與關鍵字對照表](https://github.com/g0v/bill-nicknames) | yhsiang | 建立法案別名表並陸續增修法案編號和資料列。 | [提交](https://github.com/g0v/bill-nicknames/commits/master/) |
| [環保署開放資料整理](https://github.com/g0v/epa-data) | pm5 | 建立專案並實作地號查詢介面與模組。 | [提交](https://github.com/g0v/epa-data/commits/master/) |
| [g0vis 社群視覺化](https://github.com/g0v/g0vis) | zbryikt | 提交初版視覺化程式並調整建置指令與相依套件。 | [提交](https://github.com/g0v/g0vis/commits/master/) |
| [URL Normalizer 網址正規化](https://github.com/g0v/url-normalizer.js) | ronnywang | 實作正規化介面，持續更新新聞來源規則並處理相容性。 | [提交](https://github.com/g0v/url-normalizer.js/commits/master/) |
| [AQX 空氣品質資料轉送工具](https://github.com/g0v/aqx-graphite) | gugod | 建置指標轉送邏輯並陸續增補測站。 | [提交](https://github.com/g0v/aqx-graphite/commits/master/) |
| [g0v IRC 聊天機器人](https://github.com/g0v/b0t-hubot) | youchenlee | 建置聊天機器人，實作問答與私訊功能。 | [共筆](https://g0v.hackmd.io/osEJA_j7RwmXqMp7IT2cAA)、[提交](https://github.com/g0v/b0t-hubot/commits/master/) |
| [零時廣場 g0v.today](https://github.com/g0v/g0v.today) | ETBlue | 建置活動版首頁並調整議程與頁面範本。 | [共筆](https://g0v.hackmd.io/YpoRvjQgTjmX3QZ_kjYKZQ)、[提交](https://github.com/g0v/g0v.today/commits/master/) |
| [網頁異動推播工具](https://github.com/g0v/tweet-html-diff) | gugod | 長期維護推播程式及各平台的訊息長度限制。 | [提交](https://github.com/g0v/tweet-html-diff/commits/master/) |
| [服貿公聽會資料 API](https://github.com/g0v/LetsFuMouAPI) | jessy1092 | 實作資料服務，維護範例、文件與版本。 | [提交](https://github.com/g0v/LetsFuMouAPI/commits/master/) |
| [G0cr 文字辨識工具](https://github.com/g0v/g0vcaptcha) | gugod | 建立應用程式並持續改進文字辨識流程。 | [提交](https://github.com/g0v/g0vcaptcha/commits/master/) |
| [2010 村里長選舉資料](https://github.com/g0v/election-village) | zbryikt | 建立專案並增補人口資料擷取功能。 | [提交](https://github.com/g0v/election-village/commits/master/) |
| [中選會選舉公報 PDF 處理](https://github.com/g0v/process-bulletin-cec-pdf) | gugod | 持續開發公報 PDF 處理與單字辨識流程。 | [提交](https://github.com/g0v/process-bulletin-cec-pdf/commits/master/) |
| [Nowin 核心函式庫](https://github.com/g0v/nowin_core) | fangpenlin | 匯入核心程式並維護建置選項，授權檔署名 Victor Lin。 | [LICENSE](https://github.com/g0v/nowin_core/blob/master/LICENSE)、[提交](https://github.com/g0v/nowin_core/commits/master/) |
| [台電圖號座標轉換](https://github.com/g0v/powergrid) | fangpenlin | 匯入轉換工具並修正說明，授權檔署名 Victor Lin。 | [LICENSE](https://github.com/g0v/powergrid/blob/master/LICENSE)、[提交](https://github.com/g0v/powergrid/commits/master/) |
| [災民證](https://github.com/g0v/shelter) | yutin1987 | 持續開發前端報到功能與後端服務。 | [社群討論](https://g0v-slack-archive.g0v.ronny.tw/index/channel/C59M1NZV2/2017-05)、[提交](https://github.com/g0v/shelter/commits/master/) |
| [Potluckmap 協作地圖](https://github.com/g0v/potluckmap) | ckhung | 長期維護協作地圖、示範頁與使用說明。 | [提交](https://github.com/g0v/potluckmap/commits/gh-pages/) |
| [g0v 程式庫清單 repo-info](https://github.com/g0v/repo-info) | JmeHsieh | 建置清單產生工具與排程。 | [提交](https://github.com/g0v/repo-info/commits/master/) |
| [g0v Slack 機器人](https://github.com/g0v/slack-bot) | yutin1987 | 建置機器人連線範例並實作使用者名稱查詢。 | [提交](https://github.com/g0v/slack-bot/commits/master/) |
| [Pads2foldrs](https://github.com/g0v/pads2foldrs) | JmeHsieh | 開發共筆資料收集模組並修訂 Hackfoldr 來源優先順序。 | [提交](https://github.com/g0v/pads2foldrs/commits/master/) |
| [g0v 網域管理](https://github.com/g0v/domain) | ronnywang | 維護網域設定與同步工具，僅列技術維護角色，治理由工作小組負責。 | [共筆](https://g0v.hackmd.io/pO4MZzLKRDeJNlA1KLhyVQ)、[同步程式](https://github.com/ronnywang/domain-sync)、[提交](https://github.com/g0v/domain/commits/master/) |
| [機器大使 Ambassador](https://github.com/g0v/ambassador) | caasi | 持續開發儀表板介面與圖片載入元件。 | [社群討論](https://g0v-slack-archive.g0v.ronny.tw/index/channel/C02G2SXKX/2017-12)、[提交](https://github.com/g0v/ambassador/commits/master/) |
| [Merityuan 勞基法修法紀錄](https://github.com/g0v/merityuan) | yutin1987 | 實作資料解析與網站部署。 | [提交](https://github.com/g0v/merityuan/commits/master/) |
| [中選會選舉統計](https://github.com/g0v/cec-stats) | gugod | 整理選舉結果並轉成 CSV，維護統計資料。 | [提交](https://github.com/g0v/cec-stats/commits/master/) |
| [Democracy Common 政治人物資料](https://github.com/g0v/democracy_common) | thewayiam | 持續整理各國政治人物、選區和組織關係資料。 | [提交](https://github.com/g0v/democracy_common/commits/master/) |
| [g0v 專案名錄](https://github.com/g0v/projects) | yutin1987 | 建置名錄首頁並維護網站功能與部署。 | [提交](https://github.com/g0v/projects/commits/master/) |
| [普悠瑪列車事故資料](https://github.com/g0v/1021puyuma) | kevinjcliao | 負責事故資料更新、試算表解析修正和網站重建，僅採計 2018 年該事故的紀錄。 | [提交](https://github.com/g0v/1021puyuma/commits/gh-pages/) |
| [婚姻平權志工排班](https://github.com/g0v/for-marriage-equality) | kevinjcliao | 實作即時資料功能並合併重構變更。 | [提交](https://github.com/g0v/for-marriage-equality/commits/master/) |
| [2018 全國性公民投票](https://github.com/g0v/referendum) | yutin1987 | 建立兩個程式庫的資料流程，修訂問卷文字並加入村里資料。 | [提交1](https://github.com/g0v/referendum/commits/master/)、[提交2](https://github.com/g0v/referendum_report/commits/master/) |
| [選舉日倒數機器人](https://github.com/g0v/election-day-bot) | gugod | 長期維護機器人排程、執行環境與發布版本。 | [提交](https://github.com/g0v/election-day-bot/commits/fun/) |
| [Libot](https://github.com/g0v/libot) | chenjiunhan | 建立 LINE 機器人，實作圖片儲存並修正清單顯示。 | [提交](https://github.com/g0v/libot/commits/master/) |
| [Logbot 聊天紀錄匯出](https://github.com/g0v/logbot-logs) | kiang | 建置匯出及作者篩選工具，後續抓取腳本另有貢獻者。 | [提交](https://github.com/g0v/logbot-logs/commits/master/) |
| [g0v 捐款提示器](https://github.com/g0v/donate-checker) | SeanGau、ronnywang | SeanGau 建立程式及調整顯示，ronnywang 接續維護預設名稱與提示功能。 | [提交](https://github.com/g0v/donate-checker/commits/gh-pages/) |
| [EtherCalc 快取服務](https://github.com/g0v/ethercalc-cache) | ronnywang | 建立快取服務並持續調整執行方式。 | [社群討論](https://g0v-slack-archive.g0v.ronny.tw/index/channel/C0386M58S/2024-06)、[提交](https://github.com/g0v/ethercalc-cache/commits/master/) |
| [Slack 匯出資料整理工具](https://github.com/g0v/slack-export-cleaner) | ronnywang | 建立清理腳本，後續調整匯出資料的欄位篩選。 | [提交](https://github.com/g0v/slack-export-cleaner/commits/main/) |
| [QueryMap 地圖查詢](https://github.com/g0v/querymap) | ronnywang | 建置查詢地圖並更新資料與版面。 | [社群討論](https://g0v-slack-archive.g0v.ronny.tw/index/channel/CNA60GZJM/2023-05)、[提交](https://github.com/g0v/querymap/commits/gh-pages/) |
| [民防共筆整理](https://github.com/g0v/civil-defense-hackmd) | ronnywang | 實作共筆擷取及 Markdown 解析流程。 | [提交](https://github.com/g0v/civil-defense-hackmd/commits/main/) |
| [DevSecOps300](https://github.com/g0v/devsecops300) | y12studio | 分階段編寫實作教材並擴充章節。 | [提交](https://github.com/g0v/devsecops300/commits/main/) |
| [非營利組織聊天助手](https://github.com/g0v/nonprofit-helper-chat-instruction) | paulpengtw | 撰寫初版助手指令，後續補充使用的 API。 | [提交](https://github.com/g0v/nonprofit-helper-chat-instruction/commits/main/) |
| [台灣防災地圖](https://github.com/g0v/evacuation-map-viewer) | ronnywang | 建立專案與地圖頁面，行政區選單另有貢獻者。 | [提交](https://github.com/g0v/evacuation-map-viewer/commits/main/) |
| [開放政府夥伴關係承諾事項卡片](https://github.com/g0v/ogp-commitments) | SeanGau | 建立卡片專案並製作 PDF，另有貢獻者提供 HTML 轉換腳本。 | [提交](https://github.com/g0v/ogp-commitments/commits/main/) |
| [Hackfoldr 轉 HackMD 書本模式](https://github.com/g0v/hf2hm) | ronnywang | 建立轉換工具，後續修正欄位判斷。 | [提交](https://github.com/g0v/hf2hm/commits/main/) |
| [外宣標記器](https://github.com/g0v/alarm) | bestian | 建立瀏覽器擴充功能並修訂相容性設定。 | [提交](https://github.com/g0v/alarm/commits/master/) |
| [憲法判決影響視覺化](https://github.com/g0v/consviz) | clkao | 撰寫設計文件、建立原型並迭代視覺化介面。 | [社群討論](https://g0v-slack-archive.g0v.ronny.tw/index/channel/C0AAKG273NH/2026-01)、[提交](https://github.com/g0v/consviz/commits/main/) |
| [Markdown 文件合併工具](https://github.com/g0v/md-concat) | bestian | 建立初版並調整設定與文件。 | [提交](https://github.com/g0v/md-concat/commits/master/) |
| [g0v 大松資料庫](https://github.com/g0v/g0v-database) | ronnywang | 建立查詢網站並修正部署路徑及導覽。 | [社群討論](https://g0v-slack-archive.g0v.ronny.tw/index/channel/C055ZJBKZML/2026-03)、[提交](https://github.com/g0v/g0v-database/commits/main/) |

## 仍待確認（45 個）

| 專案 | 保留原因 | 來源 |
| --- | --- | --- |
| [立法院委員會成員名單](https://github.com/g0v/ly-committee) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/ly-committee/commits/master/) |
| [Code for Welfare](https://github.com/g0v/codeforwelfare) | 多人協作，無法確認主責分工 | [提交](https://github.com/g0v/codeforwelfare/commits/master/) |
| [政府關鍵字](https://github.com/g0v/g0vkeyword) | 僅有著作權署名 | [提交](https://github.com/g0v/g0vkeyword/commits/master/) |
| [拒絕網路審查 Stop Taiwan SOPA](https://github.com/g0v/TW-ERROR-451-PAGE) | 多人協作，無法確認主責分工 | [提交1](https://github.com/g0v/TW-ERROR-451-PAGE/commits/master/)、[提交2](https://github.com/g0v/stop-taiwan-sopa/commits/master/) |
| [Issue Aspect 議題觀點對照](https://github.com/g0v/issue-aspect) | 套件所指程式庫與本案不同 | [提交](https://github.com/g0v/issue-aspect/commits/gh-pages/) |
| [台灣重要事件紀錄](https://github.com/g0v/TW-history) | 多人協作，無法確認主責分工 | [提交](https://github.com/g0v/TW-history/commits/master/) |
| [README 文件轉網頁工具](https://github.com/g0v/readme) | g0v.json 描述的是另一個專案「政誌」 | [提交](https://github.com/g0v/readme/commits/gh-pages/) |
| [監察院資料擷取工具](https://github.com/g0v/TWControlYuanData) | 多人協作，無法確認主責分工 | [提交](https://github.com/g0v/TWControlYuanData/commits/master/) |
| [g0v 文化部](https://github.com/g0v/moc) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/moc/commits/master/) |
| [3du.tw 入口頁](https://github.com/g0v/3du.tw) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/3du.tw/commits/gh-pages/) |
| [meta.g0v.tw 專案資料彙整](https://github.com/g0v/meta.g0v.tw) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/meta.g0v.tw/commits/master/) |
| [iPad Air 保護殼選擇指南](https://github.com/g0v/ipad-air-case-selector) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/ipad-air-case-selector/commits/master/) |
| [g0v 網頁應用程式產生器](https://github.com/g0v/generator-g0v-webapp) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/generator-g0v-webapp/commits/master/) |
| [g0villa 網站導覽元件](https://github.com/g0v/g0villa) | 多人協作，無法確認主責分工 | [提交](https://github.com/g0v/g0villa/commits/gh-pages/) |
| [Hackpad 自動備份](https://github.com/g0v/restore) | 原程式與文件署名不同，無法核實身分 | [提交](https://github.com/g0v/restore/commits/master/) |
| [g0v.io 佔領現場網路入口](https://github.com/g0v/g0v.io) | 多人協作，無法確認主責分工 | [提交](https://github.com/g0v/g0v.io/commits/gh-pages/) |
| [貼紙的故事 Sticker Story](https://github.com/g0v/sticker-story) | 多人協作，無法確認主責分工 | [提交](https://github.com/g0v/sticker-story/commits/master/) |
| [iPad 直播教學](https://github.com/g0v/live_teach) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/live_teach/commits/master/) |
| [前端網頁示範](https://github.com/g0v/front-end-demo) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/front-end-demo/commits/master/) |
| [中選會投票地點資料](https://github.com/g0v/cec) | 多人協作，無法確認主責分工 | [提交](https://github.com/g0v/cec/commits/master/) |
| [2014 全台投開票所](https://github.com/g0v/poll) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/poll/commits/develop/) |
| [Facebook 轉存 Parse](https://github.com/g0v/facebook2parse) | 多人協作，無法確認主責分工 | [提交](https://github.com/g0v/facebook2parse/commits/master/) |
| [Slap](https://github.com/g0v/slap) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/slap/commits/master/) |
| [意見排序工具](https://github.com/g0v/ask-sorting-statements) | 上游與本地版本的維護分工不明 | [提交](https://github.com/g0v/ask-sorting-statements/commits/master/) |
| [康熙字典與萌典引用變遷](https://github.com/g0v/citation_transition) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/citation_transition/commits/master/) |
| [八仙塵爆傷者開放資料查詢](https://github.com/g0v/color) | 多人協作，無法確認主責分工 | [提交](https://github.com/g0v/color/commits/gh-pages/) |
| [漢字按需組字工具](https://github.com/g0v/ideograph-on-demand) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/ideograph-on-demand/commits/master/) |
| [治癒魔法 bMagic](https://github.com/g0v/bMagic) | 多人協作，無法確認主責分工 | [提交](https://github.com/g0v/bMagic/commits/master/) |
| [g0v 介面設計協作](https://github.com/g0v/ui) | 多人協作，無法確認主責分工 | [提交](https://github.com/g0v/ui/commits/master/) |
| [政府標案建置參考資料](https://github.com/g0v/g0v-tender-builder) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/g0v-tender-builder/commits/master/) |
| [React Native 範例](https://github.com/g0v/react-native-sample) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/react-native-sample/commits/master/) |
| [React Native Scanbot](https://github.com/g0v/react-native-scanbot) | 多人協作，無法確認主責分工 | [提交](https://github.com/g0v/react-native-scanbot/commits/master/) |
| [Hack Your Own Body](https://github.com/g0v/hyob) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/hyob/commits/master/) |
| [React Native Studio](https://github.com/g0v/react-native-studio) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/react-native-studio/commits/master/) |
| [GGV](https://github.com/g0v/ggv) | 多人協作，無法確認主責分工 | [提交](https://github.com/g0v/ggv/commits/master/) |
| [大松問卷分析工具](https://github.com/g0v/hackathon-questionnaire) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/hackathon-questionnaire/commits/master/) |
| [講臺語當著時](https://github.com/g0v/kong2_tai5gi2_tng1_tioh8si5) | 逐字稿署名不足以確認整體專案負責人 | [提交](https://github.com/g0v/kong2_tai5gi2_tng1_tioh8si5/commits/master/) |
| [DipSpace](https://github.com/g0v/DipSpace) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/DipSpace/commits/master/) |
| [g0v 網站共用素材](https://github.com/g0v/assets) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/assets/commits/master/) |
| [台灣女性運動時間軸](https://github.com/g0v/feminist-timeline) | 僅見初次提交與授權署名 | [提交](https://github.com/g0v/feminist-timeline/commits/master/) |
| [g0v 研究論文集](https://github.com/g0v/papers) | 多人協作，無法確認主責分工 | [提交](https://github.com/g0v/papers/commits/master/) |
| [Tor 容器部署](https://github.com/g0v/docker-tor) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/docker-tor/commits/master/) |
| [g0v GitHub 協作規範 Nobody](https://github.com/g0v/nobody) | 多人協作，無法確認主責分工 | [提交](https://github.com/g0v/nobody/commits/master/) |
| [Good First Task](https://github.com/g0v/good-first-task) | 僅見零星提交或文件更新 | [提交](https://github.com/g0v/good-first-task/commits/main/) |
| [OpenCC 繁簡轉換服務](https://github.com/g0v/opencc-transformation) | 服務原型和安裝工具由不同人提交，未見後續維護分工 | [提交](https://github.com/g0v/opencc-transformation/commits/main/) |
