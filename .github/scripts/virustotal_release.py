#!/usr/bin/env python3
"""Scan GitHub Release binary assets on VirusTotal and update release notes."""

import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request

VT_BASE = "https://www.virustotal.com/api/v3"
GH_API = "https://api.github.com"
DIRECT_UPLOAD_LIMIT = 32 * 1024 * 1024  # 32 MiB
VT_MIN_INTERVAL = 16.5  # stay safely under 4 lookups/min (1 req / 15s)
SKIP_NAMES = {"SHA256SUMS"}
SKIP_SUFFIXES = (".md", ".txt", ".sig", ".asc")

START_MARKER = "<!-- virustotal:start -->"
END_MARKER = "<!-- virustotal:end -->"


class RateLimiter:
    def __init__(self, interval: float) -> None:
        self.interval = interval
        self.last_call = 0.0

    def wait(self) -> None:
        if self.last_call > 0:
            elapsed = time.monotonic() - self.last_call
            if elapsed < self.interval:
                time.sleep(self.interval - elapsed)
        self.last_call = time.monotonic()


limiter = RateLimiter(VT_MIN_INTERVAL)


def gh_request(method: str, path: str, token: str, payload=None):
    url = path if path.startswith("http") else f"{GH_API}{path}"
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {
        "Accept": "application/vnd.github+json",
        "Authorization": f"Bearer {token}",
        "User-Agent": "veil-virustotal-workflow",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if data is not None:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=60) as resp:
        raw = resp.read()
        return json.loads(raw.decode("utf-8")) if raw else {}


def vt_get(path: str, api_key: str):
    url = path if path.startswith("http") else f"{VT_BASE}{path}"
    for attempt in range(4):
        limiter.wait()
        req = urllib.request.Request(
            url,
            headers={"x-apikey": api_key, "Accept": "application/json"},
            method="GET",
        )
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                return resp.status, json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", errors="replace")
            if e.code == 404:
                return 404, {}
            if e.code == 429 and attempt < 3:
                print(f"[vt] 429 rate limit on GET {path}, sleeping 65s...", flush=True)
                time.sleep(65)
                continue
            raise RuntimeError(f"VT GET {path} failed ({e.code}): {body}")
    raise RuntimeError(f"VT GET {path} exceeded retries")


def vt_upload(file_path: str, filename: str, file_size: int, api_key: str) -> str:
    if file_size > DIRECT_UPLOAD_LIMIT:
        status, data = vt_get("/files/upload_url", api_key)
        if status != 200 or not data.get("data"):
            raise RuntimeError(f"Failed to obtain VT large upload URL: {status} {data}")
        upload_url = data["data"]
    else:
        upload_url = f"{VT_BASE}/files"

    for attempt in range(4):
        limiter.wait()
        cmd = [
            "curl",
            "-sS",
            "--max-time",
            "600",
            "-w",
            "\n%{http_code}",
            "-X",
            "POST",
            upload_url,
            "-H",
            f"x-apikey: {api_key}",
            "-F",
            f"file=@{file_path};filename={filename}",
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            raise RuntimeError(f"curl upload failed for {filename}: {res.stderr.strip()}")
        stdout = res.stdout
        if "\n" not in stdout:
            raise RuntimeError(f"Unexpected curl output for {filename}: {stdout[:200]}")
        body, code_str = stdout.rsplit("\n", 1)
        code = int(code_str.strip())
        if code in (200, 201):
            parsed = json.loads(body)
            return parsed.get("data", {}).get("id", "")
        if code == 429 and attempt < 3:
            print(f"[vt] 429 rate limit on upload {filename}, sleeping 65s...", flush=True)
            time.sleep(65)
            continue
        raise RuntimeError(f"VT upload failed for {filename} ({code}): {body[:400]}")
    raise RuntimeError(f"VT upload exceeded retries for {filename}")


def download_asset(url: str, token: str, dest: str) -> str:
    headers = {"User-Agent": "veil-virustotal-workflow"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, headers=headers)
    h = hashlib.sha256()
    with urllib.request.urlopen(req, timeout=300) as resp, open(dest, "wb") as out:
        while True:
            chunk = resp.read(1024 * 1024)
            if not chunk:
                break
            h.update(chunk)
            out.write(chunk)
    return h.hexdigest()


def format_stats(vt_payload: dict) -> tuple[str, bool]:
    attrs = vt_payload.get("data", {}).get("attributes", {})
    stats = attrs.get("last_analysis_stats") or {}
    malicious = int(stats.get("malicious", 0))
    suspicious = int(stats.get("suspicious", 0))
    undetected = int(stats.get("undetected", 0))
    harmless = int(stats.get("harmless", 0))
    timeout = int(stats.get("timeout", 0))
    failure = int(stats.get("failure", 0))
    total = malicious + suspicious + undetected + harmless + timeout + failure
    if total == 0:
        return "scanning", False
    if suspicious > 0:
        return f"`{malicious} / {total}` (+{suspicious} suspicious)", True
    return f"`{malicious} / {total}`", True


def build_section(assets_digest: str, rows: list[dict]) -> str:
    lines = [
        START_MARKER,
        f"<!-- virustotal:digest:{assets_digest} -->",
        "### VirusTotal",
        "",
        "| File | Detections | Report |",
        "| --- | --- | --- |",
    ]
    for r in rows:
        link = f"https://www.virustotal.com/gui/file/{r['sha256']}"
        lines.append(f"| `{r['name']}` | {r['status']} | [VirusTotal]({link}) |")
    lines.append(END_MARKER)
    return "\n".join(lines)


def merge_body(old_body: str, section: str) -> str:
    old_body = (old_body or "").rstrip()
    pattern = re.compile(
        re.escape(START_MARKER) + r".*?" + re.escape(END_MARKER),
        re.DOTALL,
    )
    if pattern.search(old_body):
        return pattern.sub(section, old_body, count=1) + "\n"
    if not old_body:
        return section + "\n"
    return old_body + "\n\n" + section + "\n"


def main() -> int:
    vt_key = os.environ.get("VT_API_KEY", "").strip()
    gh_token = os.environ.get("GITHUB_TOKEN", "").strip()
    repo = os.environ.get("GITHUB_REPOSITORY", "").strip()
    tag = os.environ.get("RELEASE_TAG", "").strip()
    force = os.environ.get("FORCE_RESCAN", "false").lower() == "true"

    if not vt_key:
        print("ERROR: VT_API_KEY secret is not set", file=sys.stderr)
        return 1
    if not gh_token or not repo:
        print("ERROR: GITHUB_TOKEN and GITHUB_REPOSITORY are required", file=sys.stderr)
        return 1

    if tag:
        encoded_tag = urllib.parse.quote(tag, safe="")
        release = gh_request("GET", f"/repos/{repo}/releases/tags/{encoded_tag}", gh_token)
    else:
        releases = gh_request("GET", f"/repos/{repo}/releases?per_page=1", gh_token)
        if not releases:
            print("No releases found.")
            return 0
        release = releases[0]
        tag = release["tag_name"]

    release_id = release["id"]
    old_body = release.get("body") or ""
    assets = [
        a
        for a in release.get("assets", [])
        if a["name"] not in SKIP_NAMES and not a["name"].lower().endswith(SKIP_SUFFIXES)
    ]
    assets.sort(key=lambda a: a["name"])

    if not assets:
        print(f"Release {tag} has no scannable binary assets.")
        return 0

    digest_input = "\n".join(
        f"{a['name']}:{a['size']}:{a.get('digest') or a.get('updated_at', '')}"
        for a in assets
    )
    assets_digest = hashlib.sha256(digest_input.encode("utf-8")).hexdigest()[:16]
    digest_marker = f"<!-- virustotal:digest:{assets_digest} -->"

    if not force and digest_marker in old_body:
        print(f"Release {tag} VirusTotal section is already up to date ({assets_digest}).")
        return 0

    print(f"Scanning {len(assets)} asset(s) for {repo} {tag} (digest {assets_digest})...", flush=True)

    rows: list[dict] = []
    pending: list[dict] = []

    with tempfile.TemporaryDirectory(prefix="veil-vt-") as tmpdir:
        for asset in assets:
            name = asset["name"]
            size = int(asset["size"])
            download_url = asset["browser_download_url"]
            gh_digest = asset.get("digest") or ""
            sha256 = gh_digest.split(":", 1)[1].lower() if gh_digest.startswith("sha256:") else ""

            status_text = "scanning"
            complete = False
            local_path = os.path.join(tmpdir, name)

            if sha256:
                code, payload = vt_get(f"/files/{sha256}", vt_key)
                if code == 200:
                    status_text, complete = format_stats(payload)
                    print(f"[vt] existing {name}: {status_text}", flush=True)
                else:
                    print(f"[vt] not found {name} ({sha256[:12]}), downloading ({size / 1048576:.1f} MB)...", flush=True)
                    calc = download_asset(download_url, gh_token, local_path)
                    sha256 = calc
                    print(f"[vt] uploading {name}...", flush=True)
                    vt_upload(local_path, name, size, vt_key)
                    if os.path.exists(local_path):
                        os.remove(local_path)
            else:
                print(f"[vt] downloading {name} ({size / 1048576:.1f} MB)...", flush=True)
                sha256 = download_asset(download_url, gh_token, local_path)
                code, payload = vt_get(f"/files/{sha256}", vt_key)
                if code == 200:
                    status_text, complete = format_stats(payload)
                    print(f"[vt] existing {name}: {status_text}", flush=True)
                else:
                    print(f"[vt] uploading {name}...", flush=True)
                    vt_upload(local_path, name, size, vt_key)
                if os.path.exists(local_path):
                    os.remove(local_path)

            row = {"name": name, "sha256": sha256, "status": status_text, "complete": complete}
            rows.append(row)
            if not complete:
                pending.append(row)

    if pending:
        for round_idx in range(1, 3):
            if not pending:
                break
            wait_sec = 45 if round_idx == 1 else 60
            print(f"[vt] waiting {wait_sec}s before poll round {round_idx} for {len(pending)} file(s)...", flush=True)
            time.sleep(wait_sec)
            still_pending = []
            for row in pending:
                code, payload = vt_get(f"/files/{row['sha256']}", vt_key)
                if code == 200:
                    status_text, complete = format_stats(payload)
                    row["status"] = status_text
                    row["complete"] = complete
                    print(f"[vt] poll {row['name']}: {status_text}", flush=True)
                if not row["complete"]:
                    still_pending.append(row)
            pending = still_pending

    for row in rows:
        if not row["complete"]:
            row["status"] = "scanning (see report)"

    section = build_section(assets_digest, rows)
    new_body = merge_body(old_body, section)

    gh_request("PATCH", f"/repos/{repo}/releases/{release_id}", gh_token, {"body": new_body})
    print(f"Updated release {tag} with VirusTotal results:\n")
    print(section, flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
