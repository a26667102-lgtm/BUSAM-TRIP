釜山旅行手帳 Netlify 版

旅伴不用登入,打開網址就能一起記帳、勾清單。資料存在 Netlify Blobs。

【部署方式 A:GitHub(最簡單,Netlify 會自動安裝套件)】
1. 把這個資料夾的內容放進一個新的 GitHub 倉庫(私人也可以)。
2. Netlify 後台 → Add new site → Import an existing project → 選那個倉庫。
3. 設定不用改(netlify.toml 已經寫好),按 Deploy。
4. 部署完成後,把網址傳給旅伴。

【部署方式 B:命令列】
1. 安裝 Node.js,然後執行:npm install -g netlify-cli
2. 在這個資料夾執行:npm install
3. 執行:netlify login,再執行:netlify deploy --prod
   第一次會問你要建立新網站,照著選即可。

注意:直接把資料夾拖進 Netlify 的 Drop 頁面只會有網頁,沒有共用資料,記帳不會同步。

【加密碼(建議)】
網址任何人拿到都能改資料。要擋掉外人:
Netlify 後台 → Site configuration → Environment variables → 新增 TRIP_PIN,值設成你們的通關密碼 → 重新部署。
旅伴第一次開網頁會看到密碼欄,輸入一次,手機會記住。

【同步速度】
頁面每 12 秒、或切回網頁時更新一次。自己新增的項目會立刻出現。

【檔案】
public/index.html           網站本體
netlify/functions/store.mjs 共用資料的後端(記帳、清單、匯率、人名)
netlify.toml, package.json  設定
