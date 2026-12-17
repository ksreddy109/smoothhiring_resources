import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const routePattern = /^\/(?:help|hrms|lms)(?:\/[a-z0-9_-]+)+$/;
const check = (condition, message) => { if (!condition) throw new Error(message); };

/** Prepare a lossless, reviewable import; does not connect to or write a CMS. */
export function preparePublicHelp(bytes, expectedSHA256) {
  check(Buffer.isBuffer(bytes) && /^[a-f0-9]{64}$/.test(expectedSHA256) && sha(bytes) === expectedSHA256, 'Public Help export hash mismatch');
  const input = JSON.parse(bytes.toString('utf8'));
  check(input.schema === 'smoothhiring.help-public-export.v1' && Array.isArray(input.pages), 'Unexpected public Help export');
  const nav = new Map();
  function visit(node, space, parent, order) {
    check(node && typeof node.route === 'string' && typeof node.title === 'string' && typeof node.is_group === 'boolean' && Array.isArray(node.children), 'Invalid Help navigation row');
    const route = '/' + node.route.replace(/^\/+/, '');
    check((route === '/' + space || routePattern.test(route)) && (route === '/' + space || route.startsWith('/' + space + '/')) && !nav.has(route), 'Duplicate or invalid Help navigation path');
    nav.set(route, {route, space, title:node.title, isGroup:node.is_group, parent, order});
    node.children.forEach((child, index) => visit(child, space, route, index));
  }
  for (const space of ['help', 'hrms', 'lms']) {
    const item = input.navigation?.[space]?.data;
    check(item?.space?.slug === space && Array.isArray(item.navigation), 'Invalid Help navigation space');
    item.navigation.forEach((node, index) => visit(node, space, null, index));
  }
  const seen = new Set();
  const pages = input.pages.map(page => {
    check(page && routePattern.test(page.route || '') && !seen.has(page.route), 'Duplicate or invalid Help page');
    const node = nav.get(page.route);
    check(node && !node.isGroup && node.space === page.space && node.title === page.title, 'Help page/navigation mismatch');
    check(typeof page.html === 'string' && typeof page.markdown === 'string' && page.markdown.length > 0 && /^[a-f0-9]{64}$/.test(page.sourceSHA256 || ''), 'Incomplete Help content');
    seen.add(page.route);
    return {route:page.route, space:page.space, title:page.title, description:page.description ?? null,
      seoTitle:page.seoTitle ?? null, seoDescription:page.seoDescription ?? null, publishedAt:page.publishedAt ?? null,
      parent:node.parent, order:node.order, markdown:page.markdown, sourceHtml:page.html,
      sourceMarkdownSHA256:sha(Buffer.from(page.markdown)), sourceResponseSHA256:page.sourceSHA256};
  });
  check([...nav.values()].filter(node => !node.isGroup).length === pages.length, 'Help navigation contains pages missing from the export');
  pages.sort((a,b) => a.route.localeCompare(b.route, 'en'));
  const groups = [...nav.values()].filter(node => node.isGroup);
  return {version:'website-help-import.v1', sourceSHA256:expectedSHA256, pages, groups};
}

/** Bind the separately captured public redirect for each navigation group. */
export function bindGroupRedirects(prepared, bytes, expectedSHA256) {
  check(Buffer.isBuffer(bytes) && /^[a-f0-9]{64}$/.test(expectedSHA256) && sha(bytes) === expectedSHA256, 'Help group capture hash mismatch');
  const rows = JSON.parse(bytes.toString('utf8'));
  check(Array.isArray(rows) && rows.length === prepared.groups.length, 'Incomplete Help group capture');
  const targets = new Set(prepared.pages.map(page => page.route));
  const seen = new Set();
  const byRoute = new Map(rows.map(row => [row.route, row]));
  const groups = prepared.groups.map(group => {
    const row = byRoute.get(group.route), target = '/' + String(row?.data?.redirect || '').replace(/^\/+/, '');
    check(row?.status === 200 && row.data?.status_code === 301 && /^[a-f0-9]{64}$/.test(row.responseSHA256 || '') && targets.has(target) && !seen.has(group.route), 'Unverified Help group redirect');
    seen.add(group.route);
    return {...group, redirect:target, redirectStatus:301, redirectResponseSHA256:row.responseSHA256};
  });
  return {...prepared, groupCaptureSHA256:expectedSHA256, groups};
}

/** Produce draft documents for the existing CMS; this function does not write. */
export function toCmsDocuments(prepared) {
  check(prepared?.version === 'website-help-import.v1' && /^[a-f0-9]{64}$/.test(prepared.groupCaptureSHA256 || ''), 'Bound Help import required');
  const groups = prepared.groups.map(g => {
    check(g.redirectStatus === 301 && typeof g.redirect === 'string', 'Bound group destination required');
    return {route:g.route,space:g.space,title:g.title,isGroup:true,parentRoute:g.parent,order:g.order,redirect:g.redirect,_status:'draft'};
  });
  const pages = prepared.pages.map(p => ({route:p.route,space:p.space,title:p.title,isGroup:false,parentRoute:p.parent,order:p.order,
    description:p.description,seoTitle:p.seoTitle,seoDescription:p.seoDescription,sourcePublishedAt:p.publishedAt,
    markdown:p.markdown,sourceHtml:p.sourceHtml,sourceMarkdownSHA256:p.sourceMarkdownSHA256,sourceResponseSHA256:p.sourceResponseSHA256,_status:'draft'}));
  return [...groups,...pages];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [source, expected, output, groupsFile, groupsSHA] = process.argv.slice(2);
  if (!source || !expected || !output) throw new Error('Usage: node prepare-public-help.mjs SOURCE SHA256 OUTPUT');
  let result = preparePublicHelp(fs.readFileSync(source), expected);
  if (groupsFile || groupsSHA) {
    check(groupsFile && groupsSHA, 'Both group capture and hash are required');
    result = bindGroupRedirects(result, fs.readFileSync(groupsFile), groupsSHA);
  }
  fs.writeFileSync(output, JSON.stringify(result, null, 2) + '\n', {flag:'wx'});
  console.log(JSON.stringify({pages:result.pages.length, groups:result.groups.length, sourceSHA256:result.sourceSHA256}));
}
