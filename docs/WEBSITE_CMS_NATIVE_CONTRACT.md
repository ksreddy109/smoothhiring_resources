# Native website editing contract

Same Payload CMS, staging RDS `resource_cms`, existing users and `editor` role. No account or privilege migration accompanies this extension. Existing Home `home.editor.v1` and resource pages remain supported.

`website-pages` now also stores `website.page.v1`: immutable `path`, `slug`, `pageFamily`, `templateKey`, `templatePath`; editable title/structured `contentSections` with one editable `title`, immutable source keys, paragraph introductions, native Lexical body/cards/questions and keyed responsive media arrays. Native Media selectors normalize to the explicit CMS HTTPS origin. Article fields match the website article DTO: content/excerpt/author/dates/terms/cover/retainedFigures. Sharing-image editing lives in SEO; duplicate legacy cover sharing controls stay hidden. Blog is one `blog-archive.v1` record controlling its derived pagination; the old redirect alias is not a second page.

`website-navigation` is one native draft/versioned Global containing header/footer/legal/social/contact/actions. It retains native row IDs and server-owned menu styles. Published navigation or existing-media changes enqueue both existing resource and website outboxes; drafts enqueue neither. No shell/source/version/provider credentials come from editorial content.

Native draft saves skip field validators, so server before-change hooks explicitly enforce safe links and rich-text content as well as immutable source identities. Rich-text metadata uses native Lexical NodeState; native image blocks retain their source metadata in registered hidden fields. Existing anchors cannot silently disappear. Unknown source structures remain held rather than flattened.

New page creation requires `WEBSITE_PAGE_IMPORT_COMPLETE=1` and `WEBSITE_PAGE_PUBLICATION_SCOPE=pages`. The server clones an explicitly eligible published template and creates a draft. Supported ordinary keys: ordinary-section, designed-product, industry. New articles receive server `cms:<UUID>` identity and article-reading.v1. No arbitrary source IDs or private routes are accepted. Routes use ASCII letter/number/underscore/hyphen segments; API/resources/help/hrms/lms/assets/private-preview namespaces are reserved.

The existing `/api/website-page-publications/*` private worker API stays loopback-only. Under pages profile claim advertises `pages-only`; requests declaring old Home/resource scopes reject before SQL/lease. Existing outbox/leases/revision/source locks and bounded retry/unknown-delivery attention remain. The source-pinned W3 runner owns actual website build/promotion. Never run the older Home consumer after the pages cutover.

Environment defaults for this release: Home preview enabled as already commissioned; normal-page preview flag OFF until its matching W3 private renderer is installed; import-complete OFF and publication profile Home until complete corpus/renderer acceptance. Hosted media writes require explicit CMS_MEDIA_WRITE_ENABLED=1 and CMS_MEDIA_PUBLIC_ORIGIN; local API uploads remain OFF. No daemon is installed by this source change.

Native staging proof: 355 draft imports fully compared through actual auth/HTTP; 1801 rich-text fields, 3262 source anchors, 75 image blocks, 2961 table cells; original Home revision unchanged and resources 656 published/2 drafts unchanged. Six named source holds remain. Native negative boundaries 14/14; navigation UI save/restore 7/7; actual article body edit preserves anchors/tables/links/image metadata. Exact corpus/test evidence and retained initial failures are in the E1 task output under outputs/home-cms/generic-working. This is not full-site publication acceptance.


## Native draft and publication boundary (December 8)

Native REST and Local API writes use Payload beforeOperation draft mode; an explicit published status wins over the draft argument. Draft writes enqueue nothing. Navigation publish emits one event in each of website-page-publications and resource-publications; replay of the same native publication deduplicates each queue. Both use the shared website publisher lock. Ordinary page/article publication emits only the pages event.

Rename/unpublish hooks capture the actual previously published path inside the native transaction before writing, rather than trusting a newer draft version. Only explicit prior published paths authorize withdrawal. Home and existing navigation cannot be unpublished by sending draft status outside a draft save. New cms: article publication requires an author, publication/update dates, search title and complete body before it may create a job.

Under WEBSITE_PAGE_PUBLICATION_SCOPE=pages, claim requires buildScope=pages-only, including when a stale Home worker omits scope. Rejection precedes lease/SQL access. The Home-only controller must remain disabled when pages is commissioned. Persistent pages plus resources consumers require their own exact current approval; historical Home-only approval is insufficient.
