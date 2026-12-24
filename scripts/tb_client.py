"""
Cliente centralizado para autenticação e requisições à REST API do ThingsBoard (Telix).

Suporta os perfis:
- sysadmin: criação e atualização de System Widgets globais
- tenant: testes e leitura de widgets/entidades de locatário
"""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path
from typing import Any, Literal

import requests
from dotenv import load_dotenv

Role = Literal["sysadmin", "tenant"]

REPO_ROOT = Path(__file__).resolve().parent.parent
load_dotenv(REPO_ROOT / ".env")

ROLE_ENV_MAP: dict[str, tuple[str, str]] = {
    "sysadmin": ("TB_SYSADMIN_USER", "TB_SYSADMIN_PASSWORD"),
    "tenant": ("TB_TENANT_USER", "TB_TENANT_PASSWORD"),
}


def get_base_url() -> str:
    url = os.getenv("TB_URL", "").strip().rstrip("/")
    if not url:
        raise ValueError("Variável TB_URL não definida no arquivo .env.")
    return url


def _get_credentials(role: Role) -> tuple[str, str]:
    if role not in ROLE_ENV_MAP:
        raise ValueError(f"Perfil inválido '{role}'. Use 'sysadmin' ou 'tenant'.")

    user_var, pass_var = ROLE_ENV_MAP[role]
    username = os.getenv(user_var, "").strip()
    password = os.getenv(pass_var, "").strip()

    if not username or not password:
        raise ValueError(
            f"Credenciais ausentes no .env para o perfil '{role}' ({user_var} / {pass_var})."
        )
    return username, password


def login(role: Role = "sysadmin", timeout: int = 20) -> str:
    """Autentica em /api/auth/login e retorna o JWT token para o perfil informado."""
    base_url = get_base_url()
    username, password = _get_credentials(role)

    response = requests.post(
        f"{base_url}/api/auth/login",
        json={"username": username, "password": password},
        headers={"Content-Type": "application/json", "Accept": "application/json"},
        timeout=timeout,
    )
    if not response.ok:
        raise RuntimeError(
            f"Falha no login ({role}) em {base_url}: HTTP {response.status_code} - {response.text}"
        )

    data = response.json()
    token = data.get("token")
    if not token:
        raise RuntimeError(f"Resposta de login ({role}) não retornou campo 'token'.")
    return token


def get_headers(role: Role = "sysadmin", timeout: int = 20) -> dict[str, str]:
    """Retorna os headers HTTP autenticados com JWT para o perfil informado."""
    token = login(role=role, timeout=timeout)
    return {
        "X-Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
        "Accept": "application/json",
    }


def api_request(
    method: str,
    path: str,
    role: Role = "sysadmin",
    headers: dict[str, str] | None = None,
    timeout: int = 30,
    **kwargs: Any,
) -> requests.Response:
    """Executa uma requisição autenticada à REST API do ThingsBoard."""
    base_url = get_base_url()
    req_headers = headers if headers is not None else get_headers(role=role, timeout=timeout)
    url = f"{base_url}{path if path.startswith('/') else '/' + path}"
    return requests.request(method, url, headers=req_headers, timeout=timeout, **kwargs)


def _test_role(role: Role) -> bool:
    base_url = get_base_url()
    try:
        headers = get_headers(role=role)
        resp = api_request("GET", "/api/auth/user", role=role, headers=headers)
        resp.raise_for_status()
        user_info = resp.json()
        authority = user_info.get("authority", "DESCONHECIDO")
        email = user_info.get("email", "sem-email")
        print(f"[OK] {role:<8} -> conectado em {base_url} | usuário: {email} | authority: {authority}")
        return True
    except Exception as exc:
        print(f"[ERRO] {role:<8} -> {exc}", file=sys.stderr)
        return False


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Testa autenticação na REST API do ThingsBoard (Telix)."
    )
    parser.add_argument(
        "--role",
        choices=["sysadmin", "tenant", "both"],
        default="both",
        help="Perfil para testar autenticação (padrão: both).",
    )
    args = parser.parse_args()

    roles: list[Role] = ["sysadmin", "tenant"] if args.role == "both" else [args.role]
    results = [_test_role(r) for r in roles]
    return 0 if all(results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
