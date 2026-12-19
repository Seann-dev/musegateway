"""Trusted-rule matching for automatic approval, inspired by muse-auto-approve.

The gateway already receives approval cards from Muse and can decide them
server-side (egress.approvals / egress.approval.decide). This module only
decides *whether* a card may be approved automatically:

- checkout/purchase cards are never auto-approved, whatever the mode;
- "allow everything" (YOLO) approves the rest;
- trusted rules approve only cards whose site, action, or chat the owner
  listed. Empty rules mean the feature is off.
"""

from __future__ import annotations

import re
from typing import Any
from urllib.parse import urlsplit

from muse_connect.models import ApprovalRequest

_PURCHASE_KEY = re.compile(r"checkout|purchase|payment|billing|order_total|amount_due", re.I)
_PURCHASE_TEXT = re.compile(
    r"\b(checkout|purchase|payment|pembelian|pembayaran|place (?:an )?order|"
    r"complete (?:the )?purchase|pay now|buy now|bayar sekarang|beli sekarang)\b",
    re.I,
)
_HOST = re.compile(r"(?:https?://)?((?:[a-z0-9-]+\.)+[a-z]{2,})(?::\d+)?(?:[/?#\s]|$)", re.I)


def parse_rules(value: str) -> list[str]:
    return [part.strip().casefold() for part in re.split(r"[,\n;]", value or "") if part.strip()]


def _walk(value: Any, key: str = ""):
    yield key, value
    if isinstance(value, dict):
        for child_key, child in value.items():
            yield from _walk(child, str(child_key))
    elif isinstance(value, list):
        for child in value:
            yield from _walk(child, key)


def is_purchase(approval: ApprovalRequest) -> bool:
    """True when the card spends money; such cards always wait for the owner."""
    for key, value in _walk(approval.raw):
        if _PURCHASE_KEY.search(key) and value not in (None, "", False, 0, [], {}):
            return True
        if isinstance(value, str) and _PURCHASE_TEXT.search(value):
            return True
    text = f"{approval.category}\n{approval.title}\n{approval.description}"
    return bool(_PURCHASE_TEXT.search(text))


def _hosts(approval: ApprovalRequest) -> set[str]:
    hosts: set[str] = set()
    texts = [approval.title, approval.description]
    for key, value in _walk(approval.raw):
        if isinstance(value, str):
            texts.append(value)
            if key.casefold() in {"host", "hostname", "site", "domain", "origin", "url"}:
                host = urlsplit(value if "://" in value else f"//{value}").hostname
                if host:
                    hosts.add(host.casefold())
    for text in texts:
        hosts.update(match.casefold() for match in _HOST.findall(text))
    return hosts


def _site_matches(rule: str, hosts: set[str]) -> bool:
    rule = rule.removeprefix("*.").removeprefix("www.")
    return any(host == rule or host.endswith(f".{rule}") for host in hosts)


def _action_text(approval: ApprovalRequest) -> str:
    parts = [approval.category, approval.title]
    for key, value in _walk(approval.raw):
        if isinstance(value, str) and key.casefold() in {
            "category",
            "kind",
            "permission_type",
            "permission",
            "action",
            "connector",
            "tool",
        }:
            parts.append(value)
    return "\n".join(parts).casefold()


def trusted_reason(
    approval: ApprovalRequest,
    *,
    sites: str = "",
    actions: str = "",
    chats: str = "",
) -> str | None:
    """Return which trusted rule matched ("site"/"action"/"chat"), or None."""
    if approval.session_id and approval.session_id.casefold() in parse_rules(chats):
        return "chat"
    site_rules = parse_rules(sites)
    if site_rules and any(_site_matches(rule, _hosts(approval)) for rule in site_rules):
        return "site"
    action_rules = parse_rules(actions)
    if action_rules:
        text = _action_text(approval)
        if any(rule in text for rule in action_rules):
            return "action"
    return None


def auto_approve_enabled(settings: Any) -> bool:
    return bool(
        settings.muse_yolo_mode
        or parse_rules(settings.muse_auto_approve_trusted_sites)
        or parse_rules(settings.muse_auto_approve_trusted_actions)
        or parse_rules(settings.muse_auto_approve_trusted_chats)
    )
