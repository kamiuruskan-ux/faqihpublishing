const fs = require('fs');
const { JSDOM } = require('jsdom');
let html = fs.readFileSync('dist/index.html', 'utf8');
html = html.replace(/src="\/assets/g, 'src="./assets').replace(/href="\/assets/g, 'href="./assets');

const dom = new JSDOM(html, {
  url: "file://" + __dirname + "/dist/index.html",
  runScripts: "dangerously",
  resources: "usable"
});

dom.window.addEventListener("error", (event) => {
  console.log("JSDOM Error caught!");
  console.log(event.error ? event.error.stack : event.message);
});

dom.window.addEventListener("unhandledrejection", (event) => {
  console.log("JSDOM Unhandled Rejection!");
  console.log(event.reason);
});

setTimeout(() => {
  console.log("Done waiting.");
}, 5000);
