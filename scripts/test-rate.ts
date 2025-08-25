/* eslint-disable no-console */
const url = "http://localhost:3000/api/search";
(async () => {
  for (let i = 1; i <= 10; i++) {
    const r = await fetch(url);
    console.log(i, r.status, r.headers.get("retry-after"));
  }
})();
