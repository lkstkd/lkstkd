"""경희 이기성 태권도 앱 — 학부모 휴대폰 알림 발송기 (GitHub Actions에서 몇 분마다 실행)

pushQueue(관장·사범이 공지 등록·한마디 저장 때 남긴 알림)를 읽어
 - 공지(notice)  → 연결된 학부모 전체
 - 한마디(note)  → 그 관원에게 연결된 학부모만
에게 표준 웹 푸시(VAPID + aes128gcm, RFC 8291/8292)로 보냅니다. 보낸 알림은 큐에서 지웁니다.
받는 사람은 앱이 보낸 값이 아니라 users 문서(역할·연결 자녀)로 서버에서 정합니다.
VAPID 키는 처음 실행 때 만들어 pushConfig/vapid(앱에서 못 읽음)에 두고, 공개키만 pushConfig/public 에 올립니다.
암호화·서명 부분은 이음 시그널랩 push.py 와 같은 방식입니다.
"""
from __future__ import annotations

import base64, hashlib, hmac, json, os, struct, sys, time
from urllib.parse import urlparse

import requests
import firebase_admin
from firebase_admin import credentials, firestore

SUBJECT = "mailto:kdw8116@gmail.com"
APP_URL = "https://lkstkd.github.io/lkstkd/"


def b64u(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).rstrip(b"=").decode()


def unb64u(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def _ec():
    from cryptography.hazmat.primitives.asymmetric import ec
    return ec


def _priv(k: dict):
    ec = _ec()
    return ec.derive_private_key(int.from_bytes(unb64u(k["private"]), "big"), ec.SECP256R1())


def vapid_header(endpoint: str, k: dict, now: float | None = None) -> str:
    from cryptography.hazmat.primitives import hashes
    from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature
    u = urlparse(endpoint)
    head = b64u(json.dumps({"typ": "JWT", "alg": "ES256"}, separators=(",", ":")).encode())
    body = b64u(json.dumps({"aud": f"{u.scheme}://{u.netloc}", "exp": int((now or time.time()) + 12 * 3600), "sub": SUBJECT},
                           separators=(",", ":")).encode())
    msg = f"{head}.{body}".encode()
    r, s = decode_dss_signature(_priv(k).sign(msg, _ec().ECDSA(hashes.SHA256())))
    jwt = f"{head}.{body}.{b64u(r.to_bytes(32, 'big') + s.to_bytes(32, 'big'))}"
    return f"vapid t={jwt}, k={k['public']}"


def _hkdf(salt: bytes, ikm: bytes, info: bytes, n: int) -> bytes:
    prk = hmac.new(salt, ikm, hashlib.sha256).digest()
    return hmac.new(prk, info + b"\x01", hashlib.sha256).digest()[:n]


def encrypt(payload: bytes, p256dh: str, auth: str, salt: bytes | None = None, eph=None) -> bytes:
    """RFC 8291 aes128gcm 본문."""
    from cryptography.hazmat.primitives import serialization
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    ec = _ec()
    ua_pub = unb64u(p256dh)
    eph = eph or ec.generate_private_key(ec.SECP256R1())
    as_pub = eph.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)
    shared = eph.exchange(ec.ECDH(), ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), ua_pub))
    ikm = _hkdf(unb64u(auth), shared, b"WebPush: info\x00" + ua_pub + as_pub, 32)
    salt = salt or os.urandom(16)
    cek = _hkdf(salt, ikm, b"Content-Encoding: aes128gcm\x00", 16)
    nonce = _hkdf(salt, ikm, b"Content-Encoding: nonce\x00", 12)
    ct = AESGCM(cek).encrypt(nonce, payload + b"\x02", None)
    return salt + struct.pack("!I", 4096) + bytes([len(as_pub)]) + as_pub + ct




def keys(db) -> dict:
    from cryptography.hazmat.primitives import serialization
    ec = _ec()
    ref = db.document("pushConfig/vapid")
    snap = ref.get()
    if snap.exists and snap.get("private") and snap.get("public"):
        k = {"private": snap.get("private"), "public": snap.get("public")}
    else:
        priv = ec.generate_private_key(ec.SECP256R1())
        d = priv.private_numbers().private_value.to_bytes(32, "big")
        pub = priv.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)
        k = {"private": b64u(d), "public": b64u(pub)}
        ref.set({**k, "createdAt": firestore.SERVER_TIMESTAMP})
        print("VAPID 키를 새로 만들었습니다.")
    pub = db.document("pushConfig/public").get()
    if not pub.exists or pub.get("key") != k["public"]:
        db.document("pushConfig/public").set({"key": k["public"], "updatedAt": firestore.SERVER_TIMESTAMP})
    return k


def norm(v) -> str:
    try:
        return str(int(float(v)))
    except (TypeError, ValueError):
        return str(v or "")


def ids_of(u: dict) -> set[str]:
    return {norm(v) for v in [u.get("sid"), *(u.get("childIds") or [])] if v is not None and str(v) != ""}


def deliver(db, k, uids: list[str], payload: dict) -> tuple[int, int]:
    body = json.dumps(payload, ensure_ascii=False).encode()
    sent = failed = 0
    for uid in uids:
        ref = db.document(f"pushSubs/{uid}")
        snap = ref.get()
        if not snap.exists:
            continue
        rows = snap.to_dict().get("subs") or []
        gone = set()
        for r in rows:
            try:
                ep = r["endpoint"]
                resp = requests.post(ep, data=encrypt(body, r["keys"]["p256dh"], r["keys"]["auth"]), timeout=15,
                                     headers={"Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream",
                                              "TTL": "86400", "Urgency": "high", "Authorization": vapid_header(ep, k)})
                if resp.status_code in (404, 410):
                    gone.add(ep)
                elif resp.ok:
                    sent += 1
                else:
                    failed += 1
                    print("발송 실패", resp.status_code, urlparse(ep).netloc)
            except Exception as e:  # noqa: BLE001
                failed += 1
                print("발송 오류", type(e).__name__)
        if gone:
            ref.update({"subs": [r for r in rows if r.get("endpoint") not in gone]})
    return sent, failed


def main():
    sa = os.environ.get("FIREBASE_SERVICE_ACCOUNT", "").strip()
    if not sa:
        print("FIREBASE_SERVICE_ACCOUNT 비밀값이 아직 없습니다(등록 전에는 아무것도 하지 않음).")
        return
    firebase_admin.initialize_app(credentials.Certificate(json.loads(sa)))
    db = firestore.client()
    k = keys(db)
    items = list(db.collection("pushQueue").order_by("createdAt").limit(50).stream())
    if not items:
        print("보낼 알림 없음")
        return
    users = {d.id: d.to_dict() for d in db.collection("users").stream()}
    parents = {u: d for u, d in users.items() if d.get("role") == "parent" and d.get("active") is True}
    for it in items:
        q = it.to_dict()
        by = users.get(q.get("by") or "", {})
        if by.get("role") not in ("owner", "coach") or by.get("active") is not True:
            print("권한 없는 요청이라 건너뜀")
            it.reference.delete()
            continue
        who = "관장님" if by.get("role") == "owner" else "사범님"
        if q.get("type") == "notice":
            uids = list(parents)
            payload = {"title": "도장 공지 · " + str(q.get("title") or "")[:60], "body": str(q.get("body") or "")[:180],
                       "url": APP_URL + "?go=notices", "tag": "notice-" + it.id}
        elif q.get("type") == "note":
            sid = norm(q.get("studentId"))
            uids = [u for u, d in parents.items() if sid in ids_of(d)]
            prof = db.document(f"studentProfiles/{sid}").get()
            name = (prof.to_dict() or {}).get("profile", {}).get("name", "") if prof.exists else ""
            payload = {"title": f"{who} 한마디" + (f" · {name}" if name else ""), "body": str(q.get("body") or "")[:180],
                       "url": APP_URL + "?go=home", "tag": "note-" + sid}
        else:
            it.reference.delete()
            continue
        s, f = deliver(db, k, uids, payload)
        print(f"{q.get('type')}: 학부모 {len(uids)}명, 기기 {s}대 발송, 실패 {f}")
        it.reference.delete()


if __name__ == "__main__":
    main()
