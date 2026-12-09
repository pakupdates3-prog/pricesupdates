const fs = require('fs');
const path = require('path');

const srcDir = 'C:/Users/hp/Documents/Codex/2026-10-21/mu/outputs/category-templates';
const demoDir = 'C:/Users/hp/Documents/Codex/2026-10-21/mu/outputs/project-colour-demo-extracted/project-colour-demo';
const outTemplatesDir = path.join(__dirname, '..', 'templates');

// Ensure outTemplatesDir exists
if (!fs.existsSync(outTemplatesDir)) {
  fs.mkdirSync(outTemplatesDir, { recursive: true });
}

// 1. Extract project-match CSS from project-colour-demo
const demoSample = fs.readFileSync(path.join(demoDir, '01-mobile-phones.html'), 'utf8');
const projectMatchCssIdx = demoSample.indexOf('body.project-match{');
if (projectMatchCssIdx === -1) {
  throw new Error('Could not find body.project-match in demo file!');
}
const styleCloseIdx = demoSample.indexOf('</style>', projectMatchCssIdx);
const projectMatchCss = demoSample.slice(projectMatchCssIdx, styleCloseIdx);

// Extract header and footer from project-colour-demo
const headerStart = demoSample.indexOf('<header class="site-header">');
const headerEnd = demoSample.indexOf('</header>', headerStart) + 9;
const projectHeader = demoSample.slice(headerStart, headerEnd);

const footerStart = demoSample.indexOf('<footer class="site-footer">');
const footerEnd = demoSample.indexOf('</footer>', footerStart) + 9;
const projectFooter = demoSample.slice(footerStart, footerEnd);

console.log('Project CSS length:', projectMatchCss.length);
console.log('Project Header:', projectHeader);
console.log('Project Footer:', projectFooter);

const files = [
  '01-mobile-phones.html',
  '02-laptops-macbooks.html',
  '03-cars-automobiles-pakwheels.html',
  '04-bikes-motorcycles.html',
  '05-celebrity-net-worth.html',
  '06-baby-islamic-names.html',
  '07-hotels-stays.html',
  '08-restaurants-dining.html',
  '09-batteries-ups-solar-tubular.html',
  '10-solar-panels-inverters.html',
  '11-water-pumps.html'
];

files.forEach(file => {
  const srcPath = path.join(srcDir, file);
  if (!fs.existsSync(srcPath)) {
    console.error('File missing in srcDir:', srcPath);
    return;
  }
  let content = fs.readFileSync(srcPath, 'utf8');

  // Inject project-match CSS before </style>
  if (!content.includes('body.project-match{')) {
    content = content.replace('</style>', `\n${projectMatchCss}\n</style>`);
  }

  // Update <body class="..."> to include project-match
  content = content.replace(/<body class="([^"]*)">/, (m, cls) => {
    if (!cls.includes('project-match')) {
      return `<body class="${cls} project-match">`;
    }
    return m;
  });

  // Replace header with projectHeader
  const oldHeaderStart = content.indexOf('<header class="site-header">');
  if (oldHeaderStart !== -1) {
    const oldHeaderEnd = content.indexOf('</header>', oldHeaderStart) + 9;
    content = content.slice(0, oldHeaderStart) + projectHeader + content.slice(oldHeaderEnd);
  }

  // Replace footer with projectFooter
  const oldFooterStart = content.indexOf('<footer class="site-footer">');
  if (oldFooterStart !== -1) {
    const oldFooterEnd = content.indexOf('</footer>', oldFooterStart) + 9;
    content = content.slice(0, oldFooterStart) + projectFooter + content.slice(oldFooterEnd);
  }

  // Write to project templates directory
  const outPath = path.join(outTemplatesDir, file);
  fs.writeFileSync(outPath, content, 'utf8');
  console.log(`Updated ${file} -> size: ${content.length}`);
});

console.log('All 11 template files updated with project-colour-demo style & dynamic placeholders!');
