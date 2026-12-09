#!/usr/bin/env python3
"""Update Wiki Document SEO on help.smoothhiring.com (Frappe Wiki v2)."""
import re
import sys

import frappe

UPDATES = [
    {
        "route": "help/job-posting-distribution/post-a-job",
        "meta_title": "How to Post a Job on SmoothHiring — Step-by-Step Guide | SmoothHiring Help",
        "meta_description": (
            "Learn how to post a job on SmoothHiring step by step — from job title and "
            "requirements to compensation, distribution bundles, and going live. Complete "
            "guide for SmoothHiring users."
        ),
        "page_heading": "How to Post a Job on SmoothHiring",
        "nav_title": "Post a Job",
    },
    {
        "route": "help/job-posting-distribution/job-posting",
        "meta_title": "Manage Active Job Postings in SmoothHiring | SmoothHiring Help",
        "meta_description": (
            "Learn how to manage your active job postings in SmoothHiring — edit, pause, "
            "repost, share, and track jobs from the dashboard. Step-by-step guide for customers."
        ),
        "page_heading": "Managing Active Job Postings in SmoothHiring",
        "nav_title": "Job Posting & Management",
    },
    {
        "route": "help/job-posting-distribution/optimize-job-posting",
        "meta_title": "How to Optimize a Job Posting for More Applicants | SmoothHiring Help",
        "meta_description": (
            "Tips and tools to optimize your job postings in SmoothHiring — improve titles, "
            "descriptions, keywords, and salary information to attract more qualified applicants."
        ),
        "page_heading": "How to Optimize Your Job Posting in SmoothHiring",
        "nav_title": "Optimize Job Posting",
    },
    {
        "route": "help/job-posting-distribution/sponsorship-job-boards",
        "meta_title": "Sponsored Job Postings on Job Boards | SmoothHiring Help",
        "meta_description": (
            "Learn how SmoothHiring's sponsored job postings work across major job boards — "
            "pricing, visibility, and how to set up sponsored job board distribution."
        ),
        "page_heading": "Sponsored Job Postings on Job Boards",
        "nav_title": "Sponsorship & Job Boards",
    },
    {
        "route": "help/job-posting-distribution/sponsored-jobs",
        "meta_title": "What Are Sponsored Jobs? How Sponsored Postings Work | SmoothHiring Help",
        "meta_description": (
            "Understand what sponsored jobs are, how they boost visibility on job boards, "
            "and when to use them — SmoothHiring's guide to sponsored job postings."
        ),
        "page_heading": "What Are Sponsored Jobs?",
        "nav_title": "Sponsored Jobs",
    },
    {
        "route": "help/job-posting-distribution/job-boards-distribution",
        "meta_title": "Job Board Distribution — Where Your Jobs Are Posted | SmoothHiring Help",
        "meta_description": (
            "See which job boards SmoothHiring distributes your job postings to — Indeed, "
            "LinkedIn, ZipRecruiter, Glassdoor, and 200+ more. Distribution coverage and details."
        ),
        "page_heading": "Job Board Distribution Across 200+ Job Boards",
        "nav_title": "Job Boards Distribution",
    },
    {
        "route": "help/job-posting-distribution/social-media-postings",
        "meta_title": "Post Jobs to Social Media (LinkedIn, X, Facebook) | SmoothHiring Help",
        "meta_description": (
            "Share your job postings on LinkedIn, X (Twitter), and Facebook directly from "
            "SmoothHiring. Step-by-step guide to social media job distribution."
        ),
        "page_heading": "Post Jobs to Social Media",
        "nav_title": "Social Media Postings",
    },
    {
        "route": "help/job-posting-distribution/job-advertising-budgets",
        "meta_title": "Job Advertising Budgets & Bundles | SmoothHiring Help",
        "meta_description": (
            "Set your job advertising budget in SmoothHiring — bundle options, sponsored "
            "visibility, custom budgets, and pricing for job board distribution."
        ),
        "page_heading": "Job Advertising Budgets & Bundles",
        "nav_title": "Job Advertising Budgets",
    },
]

CUSTOM_FIELDS = [
    {
        "fieldname": "meta_title",
        "label": "Meta Title",
        "fieldtype": "Data",
        "insert_after": "title",
    },
    {
        "fieldname": "meta_description",
        "label": "Meta Description",
        "fieldtype": "Small Text",
        "insert_after": "meta_title",
    },
    {
        "fieldname": "page_heading",
        "label": "Page Heading (H1)",
        "fieldtype": "Data",
        "insert_after": "meta_description",
    },
]


def ensure_custom_fields() -> None:
    for spec in CUSTOM_FIELDS:
        name = f"Wiki Document-{spec['fieldname']}"
        if frappe.db.exists("Custom Field", name):
            continue
        frappe.get_doc(
            {
                "doctype": "Custom Field",
                "dt": "Wiki Document",
                "fieldname": spec["fieldname"],
                "label": spec["label"],
                "fieldtype": spec["fieldtype"],
                "insert_after": spec["insert_after"],
            }
        ).insert(ignore_permissions=True)
    frappe.clear_cache(doctype="Wiki Document")


def sync_content_heading(content: str, heading: str) -> str:
    lines = (content or "").splitlines()
    if lines and re.match(r"^#{1,2}\s+", lines[0]):
        lines[0] = f"# {heading}"
        return "\n".join(lines)
    return f"# {heading}\n\n{content}".strip() if content else f"# {heading}\n"


def main() -> None:
    frappe.set_user("Administrator")
    ensure_custom_fields()

    updated = []
    missing = []

    for item in UPDATES:
        name = frappe.db.get_value("Wiki Document", {"route": item["route"]}, "name")
        if not name:
            missing.append(item["route"])
            continue

        doc = frappe.get_doc("Wiki Document", name)
        doc.title = item["nav_title"]
        doc.meta_title = item["meta_title"]
        doc.meta_description = item["meta_description"]
        doc.page_heading = item["page_heading"]
        doc.content = sync_content_heading(doc.content or "", item["page_heading"])
        doc.save(ignore_permissions=True)
        updated.append({"name": name, "route": doc.route})

    frappe.db.commit()
    print({"updated": updated, "missing": missing})


def run() -> None:
    main()


if __name__ == "__main__":
    site = sys.argv[1] if len(sys.argv) > 1 else "help.smoothhiring.com"
    if not getattr(frappe.local, "site", None):
        frappe.init(site=site, sites_path="/home/frappe/frappe-bench/sites")
        frappe.connect()
    run()
