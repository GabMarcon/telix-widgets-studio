"""
Remonta um Custom Widget local (descriptor.json, template.html, style.css, controller.js)
no formato do ThingsBoard v4.3.0 e envia via POST /api/widgetType usando o perfil Sysadmin
para criar ou atualizar o widget globalmente (System Widget).
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

from tb_client import api_request, get_headers


def _load_widget_payload(widget_dir: Path) -> dict[str, Any]:
    descriptor_path = widget_dir / "descriptor.json"
    html_path = widget_dir / "template.html"
    css_path = widget_dir / "style.css"
    js_path = widget_dir / "controller.js"

    if not descriptor_path.is_file():
        raise FileNotFoundError(f"Arquivo obrigatório não encontrado: {descriptor_path}")

    payload: dict[str, Any] = json.loads(descriptor_path.read_text(encoding="utf-8"))
    descriptor: dict[str, Any] = dict(payload.get("descriptor") or {})

    descriptor["templateHtml"] = html_path.read_text(encoding="utf-8") if html_path.is_file() else ""
    descriptor["templateCss"] = css_path.read_text(encoding="utf-8") if css_path.is_file() else ""
    descriptor["controllerScript"] = js_path.read_text(encoding="utf-8") if js_path.is_file() else ""

    payload["descriptor"] = descriptor
    return payload


def _refresh_existing_version(payload: dict[str, Any], headers: dict[str, str]) -> None:
    """Se o widget já possui ID no servidor, sincroniza o campo version para evitar conflito."""
    widget_id = (payload.get("id") or {}).get("id")
    if not widget_id:
        return

    resp = api_request("GET", f"/api/widgetType/{widget_id}", role="sysadmin", headers=headers)
    if resp.ok:
        remote = resp.json()
        if "version" in remote:
            payload["version"] = remote["version"]


def sync_widget(widget_dir: Path) -> dict[str, Any]:
    widget_dir = widget_dir.resolve()
    if not widget_dir.is_dir():
        raise NotADirectoryError(f"Pasta do widget não encontrada: {widget_dir}")

    headers = get_headers(role="sysadmin")
    payload = _load_widget_payload(widget_dir)
    _refresh_existing_version(payload, headers=headers)

    resp = api_request("POST", "/api/widgetType", role="sysadmin", headers=headers, json=payload)
    if not resp.ok:
        raise RuntimeError(
            f"Falha ao sincronizar widget '{widget_dir.name}': HTTP {resp.status_code} - {resp.text}"
        )

    saved: dict[str, Any] = resp.json()

    # Atualiza metadados locais (id, fqn, version, tenantId) sem gravar os códigos no descriptor.json
    descriptor_clean = dict(saved.get("descriptor") or {})
    descriptor_clean.pop("templateHtml", None)
    descriptor_clean.pop("templateCss", None)
    descriptor_clean.pop("controllerScript", None)

    updated_meta = dict(saved)
    updated_meta["descriptor"] = descriptor_clean
    (widget_dir / "descriptor.json").write_text(
        json.dumps(updated_meta, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    return saved


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Envia/atualiza um Custom Widget global (Sysadmin) no ThingsBoard v4.3.0."
    )
    parser.add_argument(
        "widget_dir",
        help="Caminho da pasta do widget, incluindo subpastas de domínio (ex.: widgets/telix-data-suite/data-importer).",
    )
    args = parser.parse_args()

    try:
        saved = sync_widget(Path(args.widget_dir))
        widget_id = (saved.get("id") or {}).get("id", "N/A")
        print(
            f"[OK] Widget sincronizado globalmente (Sysadmin): "
            f"{saved.get('name')} | fqn: {saved.get('fqn')} | id: {widget_id}"
        )
        return 0
    except Exception as exc:
        print(f"[ERRO] {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
