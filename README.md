# awesome-g0v-projects

透過全站搜尋、議題標籤、專案形式與永續發展目標，找到想參與的公民科技專案。

有感與@ael在深夜聊天時發現，[好像社群一直沒有辦法維護 g0v project hub 這種東西](https://g0v-tw.slack.com/archives/C0386M58S/p1587666570002700)，決定做一個能夠整合並追蹤專案的使用者介面，讓新血能夠更容易地找到適合的專案或是讓管理者能了解專案進度。

- [Website 網站](https://awesome.g0v.tw/)
- [專案開放資料](https://awesome.g0v.tw/data/projects.json)

## 我能找到什麼 | Features

- 專案 (根據 [手動整理](https://github.com/chunyenHuang/awesome-g0v-projects/blob/master/data/projects.csv) [大松提案列表](https://docs.google.com/spreadsheets/d/1C9-g1pvkfqBJbfkjPB0gvfBbBxVlWYJj6tTVwaI5_x8/edit#gid=1563040282))
- 提案（第 70～75 屆取自[揪松網各屆共筆](https://jothon.g0v.tw/events/)的「活動流程與專案清單」，歷史資料取自[大松提案列表](https://docs.google.com/spreadsheets/d/1C9-g1pvkfqBJbfkjPB0gvfBbBxVlWYJj6tTVwaI5_x8/edit#gid=1563040282)）
- 共筆 (根據 [g0v hackmd](https://g0v.hackmd.io/?nav=overview))
- GitHub Repo
- 參與者（坑主、具名提案人和 GitHub 貢獻者）

## 我能幫上什麼 | How can I help? 

### 加入零時政府 | Join g0v

- [點我加入 GitHub Member](https://g0v.hackmd.io/I4_oYRIvT9S0RKufKKKKvg#%E7%94%B3%E8%AB%8B%E6%88%90%E7%82%BA-member-%E6%A9%9F%E5%88%B6)
- [點我加入 Slack](https://join.g0v.tw/)

### 新增追蹤團隊或個人 | Add new organizations or users 

- [Example 範例](https://github.com/chunyenHuang/awesome-g0v-projects/pull/3)

### 幫忙補上缺失的 `g0v.json` | Create PR for adding or editing `g0v.json` for existing repos 

![Demo GIF](docs/add-edit-g0vJson.gif)

## 參考 | Reference

### 資料 | Data

- [g0v Database 資料庫說明](https://g0v.hackmd.io/eC2vgApVTu2AT7UmHeLDEg?view)
- [Slack 頻道整理](https://g0v-tw.slack.com/archives/C02G2SXKX/p1582454881007300)
- [大松提案列表](https://docs.google.com/spreadsheets/d/1C9-g1pvkfqBJbfkjPB0gvfBbBxVlWYJj6tTVwaI5_x8/edit#gid=1563040282)
- [g0v.json](https://github.com/g0v/g0v.json)

### 功能 | Feature

- [Project Hub 2019-10-20 基礎松討論筆記](https://g0v.hackmd.io/ag_WZEvPTYqzkvaukq_-Zw)
- [projecthub redux](https://g0v.hackpad.tw/projecthub-redux-9U6DLtdZc48)
- [g0v issue tracker](https://g0v.hackpad.tw/g0v-issue-tracker-iZZmyUdY57c)


## 巨人的肩膀 | Prior Art 

- [零時政府專案列表](https://tomliau33.github.io/G0vProjectList/)
- [機器大使](https://amb.g0v.tw/repos)
- [機器大使 repo](https://github.com/g0v/ambassador)
- [awesome-g0v](https://github.com/g0v/awesome-g0v)
- [g0v.json  editor](https://github.com/g0v/editor)

## 後話 | Something else

我本身也是新手，所以可能有些誤會或是不齊全(請幫補)，根據我的觀察，找專案的地方有：
專案文件
 - ex: hackmd
 - 資料最完整，裡面通常包含了進度和其他文件(ex:github)的連結
 - 但是必須要從他處先得到此文件的連結(`Issue:其它專案主的角度，是努力找各種地方讓大家知道自己的專案`)。
GitHub
 - 除非在 g0v 底下，不然一般來說是不可能知道
 - 內含的`g0v.json`基本上是不可及的
Slack
 - 有些頻道標題有基本的資料
 - 頻道很多
 - 基本上和其他管道是平行時空，如果沒有標題敘述，無法建立關聯
g0v database (google sheets)
 - 不易搜尋
 - 資料完整，但沒有進度或新資訊
我目前想解決的問題是資料分散且無法搜尋，眼下我應該會再嘗試搜集可能的資料來源，並思考建立其連結的方式。

以我自己的經歷，當初剛知道g0v的時候，我先到官網看，發現很多連結都失效(hub也不能登入，一開始還以為沒有人了)文章也停留在2016-2018，後來發現了slack，加入後在 #general 看到 #disfactory 的徵人廣告，加入了頻道後看了一下共筆和Github Repo，發現其實幫不上什麼忙(技術落差)，就變成廢人在裡面旁聽。又陸續加入了一些看似有趣的頻道，但很多都沒有人在使用了。偶爾我會看一下Hackmd的新文章，但大部分時間都在神遊和清理未讀訊息。想說如果有一個地方可以讓我找一下還有在進行的專案會很不錯，也想有一個像是賞金獵人版一樣的東西，可以看一下有什麼簡單的任務可解(目前就是 #general)。

## 本機開發

使用 Node.js 24。在根目錄執行以下指令。首次更新資料前，請在本機環境設定有讀取公開資料權限的 GITHUB_TOKEN，避免將憑證寫入專案。

```sh
npm ci
npm ci --prefix web
npm test
npm run data
npm start
```

資料更新會讀取公開提案試算表、HackMD 封存與 GitHub，將結果存入 web/public/data。已有資料可直接 npm start。修改 CSV 或關聯規則後重新執行 npm run data。npm run build 會產生 web/build，包含靜態專案頁、分類頁、搜尋索引、sitemap.xml 與 llms.txt。

## 資料維護

- [data/hackathon-proposals.json](data/hackathon-proposals.json) 按屆收錄各活動試算表的提案區，不含開場、中場短講、成果報告或參加者聯絡資料。每屆的 sheet 指向原分頁，sourceRow 是原表列號。補入新屆次時請收齊整屆，建置會優先採用本檔涵蓋的屆次，避免和總表重複。
- 分屆資料的 g0v_db_rows 使用「屆數 × 1000 ＋ 原表列號」，例如第 75 屆第 15 列為 75015。歷史總表仍沿用原始列號。

- data/projects.csv 以試算表原始列號與完整 GitHub 儲存庫名稱連結資料。新增專案前先比對坑主、共筆和程式庫，延續提案優先併入既有專案。
- 共筆依網址、完整專案名、data/hackmd-tags.json 的標籤及 data/hackmd-titles.json 的專名比對。網址支援文件 ID、短 ID 和 `@帳號/自訂網址`，書本連結會解析內頁。data/hackmd-titled-tags.json 的標籤只用於有標題且非 Untitled 的共筆。標題中的專名優先比對較長的詞。範本標題與無標題共筆保留供核對。
- data/taxonomy.json 定義議題、形式和別名。分類先比對專案名與原始標籤，再參考提案關鍵字。以 data/project-topics.json 修正個別分類。
- data/sdgs.json 記錄[聯合國永續發展目標](https://sdgs.un.org/2030agenda)的中文簡稱、細項及專案對照理由。只在資料支持時指定細項。編輯對照不代表認證或成效評估。

## 發布

GitHub Pages 的來源選 GitHub Actions，保留 awesome.g0v.tw 自訂網域。每天台灣時間凌晨 3 點（前一天 UTC 19:00）、推送到 master 或手動觸發時，.github/workflows/publish.yml 會更新資料、建置並發布網站。使用 Actions 內建權杖與快取。首次同步可能需要等待 GitHub API 配額恢復。

切換後確認既有專案連結、資料更新與 GA4 即時報表，在 Search Console 提交網站地圖。確認舊資料網址沒有外部使用者後，再另行停用舊排程與儲存服務。GA4 僅在正式站啟用，搜尋事件只記錄結果數和是否命中。

網站標誌取自 [g0v/landing-page](https://github.com/g0v/landing-page/tree/6379d3183099a06cb779ac5e074c48aaa62e145e/web/static/assets/img)。

## 坑主與 GitHub 帳號對照

`data/people.json` 是人物關聯的維護入口。每筆包含一個 GitHub 帳號、坑主名稱陣列及對照依據。第一個名稱是主要入口，其他名稱需要附上 aliasEvidence。原始 CSV 保留原始署名，不依同名或部分字串自動合併。

- evidence 為 owners.csv 代表原始名單有可用的 GitHub 帳號。其餘填入同名帳號實際參與的專案程式庫，頁面會標明屬於推定對照。發現誤配可修正或移除該筆，重新建置即可。
- 坑主名稱區分大小寫，GitHub 帳號忽略大小寫。共同署名只有已收錄的名稱才拆開比對。組織、匿名及機器人不列入個人對照。
- `npm test` 檢查重複、別名、原始名單及角色合併。調整對照後重新執行 `npm run build`。人物清單依現有資料整理，不代表完整參與歷史。


### 參與者資料更新

每次更新都會重新整理程式庫與參與者資料。程式庫推送時間和預設分支都沒變時會沿用快取。此流程不抓取 GitHub Issues。

設定 GITHUB_TOKEN 後，npm run data 會一併更新 GitHub 公開頭像網址與自介。已有本機專案資料時，可單獨執行 npm run profiles，再執行 npm run build 或重新啟動 npm start。自介以純文字嵌入介紹頁，頭像由訪客瀏覽器向 GitHub 載入。沒有自介時僅顯示參與摘要，頭像載入失敗時改用像素圖。

### 專案活躍度與智慧搜尋

每次建置時，取最近提案、GitHub 推送、共筆編輯中最新的有效日期。30 天內、31 至 180 天、超過 180 天和資料不足分開顯示，忽略未來日期。這些紀錄無法判斷團隊是否仍在招募。

搜尋在瀏覽器使用靜態索引。web/src/intent.mjs 定義常見問法、議題同義詞與協作技能。可用「我會設計」「查證謠言」「最近活躍的專案」「我想找曾經做過教育與 AI 的人」測試。搜尋結果會標示解讀條件，可切回原文搜尋。技能以歷次需求為依據，人物依參與專案列出，未推斷個人專長。

### 首頁精選專案

每天建置時依台灣日期產生 10 批精選，每批最多 3 個專案。近 30 天有活動的專案、近 180 天提案曾列出協作需求的專案及資料較完整的專案會優先入選。同一輪不重複，並盡量分散每批的議題。提案需求只代表當時的紀錄。

可在 `data/featured.json` 依序填入專案完整名稱，例如 `["萌典", "Cofacts 真的假的"]`。每批優先放一個指定專案，重複或不存在的名稱會略過。使用空陣列即可全部自動挑選。執行 `npm run build` 後可在 `web/public/data/stats.json` 的 `featured` 查看名單。

### 多語系開發

新增功能時，介面文案、按鈕、提示、無障礙標籤與錯誤訊息都要提供繁中、英文、日文與韓文。優先使用 i18next，並同步維護 `web/public/assets/i18n/translations/zh-TW.json` 、`en-US.json`、`ja-JP.json`、`ko-KR.json`。靜態頁與搜尋共用的英文文案要在 `web/src/locale.mjs` 補上日韓譯文。新增分類請同步更新 `web/src/tagLabels.mjs`，SDG 對照說明則更新 `web/src/sdgReasons.en.json`。網址和篩選條件使用原始資料值。保留使用者姓名、專案原文和未收錄的自由標籤。

執行 `npm test` 檢查翻譯鍵、分類與 SDG 說明。介面有變動時，請在桌機與手機來回切換語言，確認選取狀態、連結和排版。

### 多語系網址與搜尋索引

繁中保留原網址，英文、日文、韓文使用相同路徑加上 `/en/`、`/ja/`、`/ko/`。直接開啟或分享網址時，以網址指定的語言為準。切換語言會保留查詢參數與頁內錨點。新增站內連結請用 `localLink`，React Router 的路由使用既有 basename。圖片、資料檔和外部連結共用原路徑。

`npm run build` 會在 `web/build` 產生四語靜態 HTML。每頁包含在地化摘要、canonical、雙向 hreflang、x-default、Open Graph 與 JSON-LD。專案、提案與署名保留來源文字。新增可索引頁型時，請更新 `web/seo.mjs` 的路由清單、摘要與翻譯，並確認 `sitemap.xml` 只收錄正式網址。四語 `llms.txt` 提供公開資料入口。

請在儲存庫根目錄和 web 分別安裝依賴後執行 `npm test`。檢查 SEO 時請直接預覽建置產物，例如 `python3 -m http.server 4182 --bind 127.0.0.1 --directory web/build`。開發伺服器共用原始 HTML，正式的四語標頭在建置時產生。
