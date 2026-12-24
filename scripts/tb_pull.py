"""
Baixa um Custom Widget do ThingsBoard v4.3.0 e separa em arquivos locais:
  widgets/[<grupo>/]<slug-do-nome>/
    ├── descriptor.json
    ├── template.html
    ├── style.css
    └── controller.js
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import unicodedata
from pathlib import Path
from typing import Any

from tb_client import REPO_ROOT, Role, api_request, get_headers


def slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode("ascii")
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", normalized).strip("-").lower()
    return slug or "widget"


def find_widget_info(
    widget_name: str, role: Role, headers: dict[str, str]
) -> dict[str, Any]:
    """Busca o WidgetTypeInfo pelo nome ou FQN na API do ThingsBoard v4.3.0."""
    params: dict[str, Any] = {
        "pageSize": 100,
        "page": 0,
        "textSearch": widget_name,
        "fullSearch": "true",
    }
    if role == "tenant":
        params["tenantOnly"] = "true"

    resp = api_request("GET", "/api/widgetTypes", role=role, headers=headers, params=params)
    resp.raise_for_status()
    items: list[dict[str, Any]] = resp.json().get("data", [])

    if not items and role == "tenant":
        # Fallback: busca incluindo system widgets visíveis ao tenant
        params["tenantOnly"] = "false"
        resp = api_request("GET", "/api/widgetTypes", role=role, headers=headers, params=params)
        resp.raise_for_status()
        items = resp.json().get("data", [])

    if not items:
        raise LookupError(f"Nenhum widget encontrado para '{widget_name}' (perfil: {role}).")

    target = widget_name.strip().lower()
    exact_matches = [
        item
        for item in items
        if (item.get("name") or "").strip().lower() == target
        or (item.get("fqn") or "").strip().lower() == target
    ]

    if len(exact_matches) == 1:
        return exact_matches[0]

    candidates = exact_matches if exact_matches else items
    if len(candidates) == 1:
        return candidates[0]

    lines = [f"Múltiplos widgets encontrados para '{widget_name}'. Especifique o nome exato ou FQN:"]
    for c in candidates:
        lines.append(f"  - {c.get('name')} (fqn: {c.get('fqn')}, id: {c.get('id', {}).get('id')})")
    raise LookupError("\n".join(lines))


def pull_widget(
    widget_name: str,
    role: Role = "sysadmin",
    group: str | None = None,
    out_dir: Path | None = None,
) -> Path:
    headers = get_headers(role=role)
    info = find_widget_info(widget_name, role=role, headers=headers)
    widget_id = info["id"]["id"]

    resp = api_request("GET", f"/api/widgetType/{widget_id}", role=role, headers=headers)
    resp.raise_for_status()
    widget_details: dict[str, Any] = resp.json()

    descriptor: dict[str, Any] = dict(widget_details.get("descriptor") or {})
    template_html = descriptor.pop("templateHtml", "") or ""
    template_css = descriptor.pop("templateCss", "") or ""
    controller_js = descriptor.pop("controllerScript", "") or ""

    metadata = dict(widget_details)
    metadata["descriptor"] = descriptor

    base_out = out_dir if out_dir is not None else (REPO_ROOT / "widgets")
    if group:
        base_out = base_out / slugify(group)
    slug = slugify(widget_details.get("name") or widget_name)
    target_dir = base_out / slug
    target_dir.mkdir(parents=True, exist_ok=True)

    (target_dir / "descriptor.json").write_text(
        json.dumps(metadata, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    (target_dir / "template.html").write_text(template_html, encoding="utf-8")
    (target_dir / "style.css").write_text(template_css, encoding="utf-8")
    (target_dir / "controller.js").write_text(controller_js, encoding="utf-8")

    return target_dir


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Baixa um widget do ThingsBoard v4.3.0 para widgets/<slug>/."
    )
    parser.add_argument("widget_name", help="Nome exato ou FQN do widget no ThingsBoard.")
    parser.add_argument(
        "--role",
        choices=["sysadmin", "tenant"],
        default="sysadmin",
        help="Perfil de acesso à API (padrão: sysadmin).",
    )
    parser.add_argument(
        "--group",
        default=None,
        help="Subpasta de domínio/pacote dentro de widgets/ (ex.: telix-data-suite).",
    )
    args = parser.parse_args()

    try:
        saved_dir = pull_widget(args.widget_name, role=args.role, group=args.group)
        print(f"[OK] Widget salvo em: {saved_dir}")
        return 0
    except Exception as exc:
        print(f"[ERRO] {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
