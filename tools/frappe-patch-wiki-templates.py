from pathlib import Path

p = Path("/home/frappe/frappe-bench/apps/wiki/wiki/templates/wiki/document.html")
t = p.read_text()
t = t.replace(
    "{% block title %}\n    {{ doc.title }}\n{% endblock %}",
    "{% block title %}\n    {{ doc.meta_title or doc.title }}\n{% endblock %}",
)
t = t.replace("{{ doc.title }}</h1>", "{{ doc.page_heading or doc.title }}</h1>")
if "doc.meta_description" not in t:
    t = t.replace(
        "{% block head %}\n<link rel=\"icon\"",
        "{% block head %}\n{% if doc.meta_description %}\n"
        '<meta name="description" content="{{ doc.meta_description }}">\n'
        "{% endif %}\n<link rel=\"icon\"",
    )
p.write_text(t)
print("patched", p)
