const fs = require('fs');
const path = require('path');

const DOMAIN = 'https://5minssummary.com';
const TODAY = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format

// 1. Main Root Pages (High Priority)
const rootPages = [
    { file: 'index.html', url: `${DOMAIN}/`, priority: '1.0', changefreq: 'daily' },
    { file: 'Article.html', url: `${DOMAIN}/Article.html`, priority: '0.9', changefreq: 'daily' },
    { file: 'Science.html', url: `${DOMAIN}/Science.html`, priority: '0.9', changefreq: 'daily' },
    { file: 'History.html', url: `${DOMAIN}/History.html`, priority: '0.9', changefreq: 'daily' },
    { file: 'Weekly.html', url: `${DOMAIN}/Weekly.html`, priority: '0.9', changefreq: 'weekly' },
    { file: 'Tools.html', url: `${DOMAIN}/Tools.html`, priority: '0.9', changefreq: 'weekly' },
    { file: 'affiliate.html', url: `${DOMAIN}/affiliate.html`, priority: '0.5', changefreq: 'monthly' }
];

const urls = [];

// Root pages add karein (agar file folder mein maujood hai)
rootPages.forEach(page => {
    if (fs.existsSync(path.join(__dirname, page.file))) {
        urls.push({
            loc: page.url,
            lastmod: TODAY,
            changefreq: page.changefreq,
            priority: page.priority
        });
    }
});

// 2. 'posts/' folder ki saari HTML files scan karein
const postsDir = path.join(__dirname, 'posts');
if (fs.existsSync(postsDir)) {
    const postFiles = fs.readdirSync(postsDir).filter(file => file.endsWith('.html')).sort();
    postFiles.forEach(file => {
        const stats = fs.statSync(path.join(postsDir, file));
        const modDate = stats.mtime.toISOString().split('T')[0];
        urls.push({
            loc: `${DOMAIN}/posts/${file}`,
            lastmod: modDate,
            changefreq: 'monthly',
            priority: '0.8'
        });
    });
}

// 3. 'tools/' folder ki saari HTML files scan karein
const toolsDir = path.join(__dirname, 'tools');
if (fs.existsSync(toolsDir)) {
    const toolFiles = fs.readdirSync(toolsDir).filter(file => file.endsWith('.html')).sort();
    toolFiles.forEach(file => {
        const stats = fs.statSync(path.join(toolsDir, file));
        const modDate = stats.mtime.toISOString().split('T')[0];
        urls.push({
            loc: `${DOMAIN}/tools/${file}`,
            lastmod: modDate,
            changefreq: 'monthly',
            priority: '0.7'
        });
    });
}

// 4. XML format generate karein
let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

urls.forEach(item => {
    xml += `  <url>\n`;
    xml += `    <loc>${item.loc}</loc>\n`;
    xml += `    <lastmod>${item.lastmod}</lastmod>\n`;
    xml += `    <changefreq>${item.changefreq}</changefreq>\n`;
    xml += `    <priority>${item.priority}</priority>\n`;
    xml += `  </url>\n`;
});

xml += `</urlset>\n`;

// 5. sitemap.xml mein save karein
fs.writeFileSync(path.join(__dirname, 'sitemap.xml'), xml, 'utf8');
console.log(`✅ Success! Generated sitemap.xml with ${urls.length} total URLs.`);