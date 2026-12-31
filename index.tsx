import https from "node:https";

const PORT = Number(Bun.env.PORT || 3000);
const TLS_PORT = 8443;
const PROXY_IP: [number, number, number, number] = [66, 33, 22, 226];
const PROXY_PORT = 30044;

const CA_CERT_PEM = `-----BEGIN CERTIFICATE-----
MIIDWDCCAkCgAwIBAgIUH3mXWkkypghvhy2yl2mTxPbDqqcwDQYJKoZIhvcNAQEL
BQAwRDEcMBoGA1UECgwTUHJpdmF0ZSBMb2NrZXQgR29sZDEkMCIGA1UEAwwbUHJp
dmF0ZSBMb2NrZXQgR29sZCBSb290IENBMB4XDTI2MTExMzE5MzI0MFoXDTM2MTEx
MTE5MzI0MFowRDEcMBoGA1UECgwTUHJpdmF0ZSBMb2NrZXQgR29sZDEkMCIGA1UE
AwwbUHJpdmF0ZSBMb2NrZXQgR29sZCBSb290IENBMIIBIjANBgkqhkiG9w0BAQEF
AAOCAQ8AMIIBCgKCAQEA2GIZkgbd0mKD0bVplFuz3sTHnWFB0QesuqLLYtqaTthP
ni8n4fYljxG8Ey/1Gi2N1pjTvKFEO6lB9cyi5tDLsh8bLRZ8KgKkYm1ZgB7hRye4
4qHv2ou1iQ1Vy1nNJyNu/HfTHtraP8qHrrV+1HRqvzumI3IZuGVjFOUxXsAyyGan
IMJE9FS2qL80knW8ba1i3cdQx1HF7MSUjoFNS9Rep40eM5+Bl36L4LkzkcnK5pOU
gpT+fcND4h8HW5zPy8AcTphubDKGQ1Gs9EuF07AYx/agc4/6/I3Qd4/Vf5mTO/S6
9RHLle6rL7QS9zMvzsImU6rV9SQrELYYbJoqzyPwnwIDAQABo0IwQDAPBgNVHRMB
Af8EBTADAQH/MA4GA1UdDwEB/wQEAwIBhjAdBgNVHQ4EFgQUuWge+YhvFzC0xT8Q
e90xGQbnXUowDQYJKoZIhvcNAQELBQADggEBAJBzbfJDXNmQJ5dT77P06JQIzARI
Y1TO27MTgfDf1X6IpDjC9W2UOwUh364MYtxKSLPgegB2fY31PKf+/1hu3D7XMN52
aOHVVz14GTNxcVZlgyUct35/zOtu1cnurwRaL9Laq7K8cM1mZu15CFooxXPnLerC
vprBE9hfb9UXmcSxKvMxZ2N2kAW1npzs7BrRRTiAJ5Blk4+BtDfCyzzhdD23Mmzl
dvrKZVPTIvoUR8NU3VUi1GYAj0LgWavXNHy8jeWxr3AGpu8gL+tSYuRmJ0sPGIkj
Y6/8I7eFvlUNGKg2gPxXBYeWGmik7RWtshLUG8uQwXfJBnE2QGub80Q0fT0=
-----END CERTIFICATE-----`;

const SERVER_CERT_PEM = `-----BEGIN CERTIFICATE-----
MIIEfzCCA2egAwIBAgIUVD5oU6WkThGQ4YldctMb2uSVUCswDQYJKoZIhvcNAQEL
BQAwRDEcMBoGA1UECgwTUHJpdmF0ZSBMb2NrZXQgR29sZDEkMCIGA1UEAwwbUHJp
dmF0ZSBMb2NrZXQgR29sZCBSb290IENBMB4XDTI2MTExMzE5NDM1OFoXDTI3MTIx
MzE5NDM1OFowOzEcMBoGA1UECgwTUHJpdmF0ZSBMb2NrZXQgR29sZDEbMBkGA1UE
AwwSYXBpLnJldmVudWVjYXQuY29tMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIB
CgKCAQEAkqXXmyEYbyPS/j7ot1c+5bshS3GaFMgEBST6nMs3FFECa83cdB6Yu/zr
DaxCODyDY2e4F/8h+9dvaDn+qi48aU/tzOqb9Pn3s4zpOW2XdAN6rR6+DAlGZVcB
pp2qKdarmi0sFAsPlcZy4jWQlkdarNxiO5sr0KVdP553wXjS6eS2Og6RaRSL/ALH
DJbwi4JWP9AeurE7Vdqly/VR/WOJ5YrWR4BtHATZWFExTZWNFYp8w3Kh2QV0zMF1
19wy6PmVz3390VI3VraRkXVJEBJQ7y4C8y4E/9xQetYvvzhRu/jN18GbdeYXKRhq
bSzTXVgPyM1ubcoWyu6J1tYr8jqzEQIDAQABo4IBcDCCAWwwCQYDVR0TBAIwADAO
BgNVHQ8BAf8EBAMCBaAwEwYDVR0lBAwwCgYIKwYBBQUHAwEwgfkGA1UdEQSB8TCB
7oISYXBpLnJldmVudWVjYXQuY29tghAqLnJldmVudWVjYXQuY29tgiNmaXJlYmFz
ZXJlbW90ZWNvbmZpZy5nb29nbGVhcGlzLmNvbYIUYXBpLmxvY2tldGNhbWVyYS5j
b22CEioubG9ja2V0Y2FtZXJhLmNvbYIrdXMtY2VudHJhbDEtbG9ja2V0LTQyNTJh
LmNsb3VkZnVuY3Rpb25zLm5ldIIsbG9ja2V0LWdvbGQtc2VydmVyLXByb2R1Y3Rp
b24udXAucmFpbHdheS5hcHCCFnRyYW13YXkucHJveHkucmx3eS5uZXSHBEIhFv4w
HQYDVR0OBBYEFPRgEw0YBNhffe26THxjGj1aN9OZMB8GA1UdIwQYMBaAFLloHvmI
bxcwtMU/EHvdMRkG511KMA0GCSqGSIb3DQEBCwUAA4IBAQB/EoqsEnzAE+nrEAAv
Fpdk+uakZqsl2SOd3Ma/qET50RHLk8osvltSaeq8xpljq5w1HL93M7FWk6W8aWWy
JJ7JPtbT8j0ZjE/BzzAFSyw91/jvmD+sN9ZhToFSJT48X+lCIwd4L9pVmBODy1sH
ZDO5wQIuvf4Iu3tGL8q7ZZkuKAA5pY4UxymSszdETa/19izBcUnrKKDcYPHveGBv
sjP/L9zV7eiv7ZpBI4BrgGxNS/2fNkBOqUTyAcWnKNmqyjJRPk7WccLDPRLR1e4s
bo36K8sZEe2MJRP3O5TbJdK0Tt/xMvDIADKmEmfb0CCYjB2o+K9RqeLUAOPxCrA5
jPtz
-----END CERTIFICATE-----`;

const SERVER_KEY_PEM = `-----BEGIN RSA PRIVATE KEY-----
MIIEowIBAAKCAQEAkqXXmyEYbyPS/j7ot1c+5bshS3GaFMgEBST6nMs3FFECa83c
dB6Yu/zrDaxCODyDY2e4F/8h+9dvaDn+qi48aU/tzOqb9Pn3s4zpOW2XdAN6rR6+
DAlGZVcBpp2qKdarmi0sFAsPlcZy4jWQlkdarNxiO5sr0KVdP553wXjS6eS2Og6R
aRSL/ALHDJbwi4JWP9AeurE7Vdqly/VR/WOJ5YrWR4BtHATZWFExTZWNFYp8w3Kh
2QV0zMF119wy6PmVz3390VI3VraRkXVJEBJQ7y4C8y4E/9xQetYvvzhRu/jN18Gb
deYXKRhqbSzTXVgPyM1ubcoWyu6J1tYr8jqzEQIDAQABAoIBABu3stfEWpzvFXsu
ose8esvrIbDjyO6ym2fphGDMXB2/7gg4QbnE6rNla3wLGf0NGvxX50jJ1T+HiawW
ghbiZFK3Y8f+c/nKoVHTiWVsXFr2KWK9U8hsnFydJFe8pyP/SjH65cDoEksJ1j8B
RtHQrMfNY9fGTXLDPqu+pP3xe1PvuFLvZ2haJ3Ds+2bzeFHs8OSobVE9Y+J7/Us7
Zyfq+frEMXm/Fk3XDJkIBAFBhcOYjlL4bR8gH77GxAX9ZF/3SRlTCcYk+YndJwmk
bunXIGgdpkRF7s+I4MoHWBGWZ6QVpyJzPzuCN4eV2L23dwG+t0Rsz6qodi/ByIzf
4qgI1S0CgYEAzKt2hFv+BeeXBBEy/bLXPFXtWyqd8RIpfhSp8y6y9ru2Yxm18SnX
Ro6tkwdcpnVj0sWmajT8y9T0SAY5pqpq4MZzZHUXAM+Wpw1vqK6eTYqrP7tf3+rr
A0OSUbix+683Oj7NeTMg2KWnS1uX51B8BvHJ6CfSKEwpM7Bo544SbXcCgYEAt20p
IAH1Jq4XOkBrlvlg6TsZjVxPnS6tK8hkY81X+nDbsu/xtXFQI9Nm4LEe8WP7uFLD
o4KcSS3ljJ9n7d33vBHyKzkVDER7BHo8oU4WaHgUxAvXwNE+lsAY8LWv3yoDqh9H
t5AjRwhCgsuO6erOajLLJLyif4fNiO+BjQ615bcCgYEAlqoSENV3ZflZ3hCbLM8e
SrgmhloU8oWgLcQgZ3gVHjSIyuL+YI2gf7xAYl+lAJSh62K8Yqqm/ZXCTdLnVZ1W
GCl+gJEBYgNur4Lgk5gXyJUwAzZ4GWnhnwF7ENWZj+EoEqRwtavBnjozsPG4HPvO
kX4kV9YYirmmCvrt/qdDQXkCgYBe9KTQjBLkJkWiA01vR8QymUS+GGaioVJGkyPd
QqVj4d7qQCrp2jI5iav9b9Pr9O2P21CqKehMPfVSmgcMbddcxhGO7KsHwb/JbppK
iwkwpdFiOBtGF0yGcAW5PuU/6xkgjbbrwTNyB0WfPk/KqqKW+ZqOdxTMXno5hHuV
kWL6+wKBgAE2rEazx2LXailEf/ZQT4O5PDjagr7AjBWvidnbV2ffXpKTr/9nUh8a
N4IyzMwzckg1LG+P2GSmkFEiERVobFtNbB9Z1Onje9/FK0DgrnkoG8et4pGE+VU0
5F7qH7gXKleR0so9f2plN6xIhskZVNrKggDdbySpa/OhBIZIgqqw
-----END RSA PRIVATE KEY-----`;

const MOBILECONFIG_XML = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>PayloadContent</key>
    <array>
        <dict>
            <key>PayloadCertificateFileName</key>
            <string>Private Locket Gold Root CA</string>
            <key>PayloadContent</key>
            <data>MIIDWDCCAkCgAwIBAgIUH3mXWkkypghvhy2yl2mTxPbDqqcwDQYJKoZIhvcNAQELBQAwRDEcMBoGA1UECgwTUHJpdmF0ZSBMb2NrZXQgR29sZDEkMCIGA1UEAwwbUHJpdmF0ZSBMb2NrZXQgR29sZCBSb290IENBMB4XDTI2MTExMzE5MzI0MFoXDTM2MTExMTE5MzI0MFowRDEcMBoGA1UECgwTUHJpdmF0ZSBMb2NrZXQgR29sZDEkMCIGA1UEAwwbUHJpdmF0ZSBMb2NrZXQgR29sZCBSb290IENBMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA2GIZkgbd0mKD0bVplFuz3sTHnWFB0QesuqLLYtqaTthPni8n4fYljxG8Ey/1Gi2N1pjTvKFEO6lB9cyi5tDLsh8bLRZ8KgKkYm1ZgB7hRye44qHv2ou1iQ1Vy1nNJyNu/HfTHtraP8qHrrV+1HRqvzumI3IZuGVjFOUxXsAyyGanIMJE9FS2qL80knW8ba1i3cdQx1HF7MSUjoFNS9Rep40eM5+Bl36L4LkzkcnK5pOUgpT+fcND4h8HW5zPy8AcTphubDKGQ1Gs9EuF07AYx/agc4/6/I3Qd4/Vf5mTO/S69RHLle6rL7QS9zMvzsImU6rV9SQrELYYbJoqzyPwnwIDAQABo0IwQDAPBgNVHRMBAf8EBTADAQH/MA4GA1UdDwEB/wQEAwIBhjAdBgNVHQ4EFgQUuWge+YhvFzC0xT8Qe90xGQbnXUowDQYJKoZIhvcNAQELBQADggEBAJBzbfJDXNmQJ5dT77P06JQIzARIY1TO27MTgfDf1X6IpDjC9W2UOwUh364MYtxKSLPgegB2fY31PKf+/1hu3D7XMN52aOHVVz14GTNxcVZlgyUct35/zOtu1cnurwRaL9Laq7K8cM1mZu15CFooxXPnLerCvprBE9hfb9UXmcSxKvMxZ2N2kAW1npzs7BrRRTiAJ5Blk4+BtDfCyzzhdD23MmzldvrKZVPTIvoUR8NU3VUi1GYAj0LgWavXNHy8jeWxr3AGpu8gL+tSYuRmJ0sPGIkjY6/8I7eFvlUNGKg2gPxXBYeWGmik7RWtshLUG8uQwXfJBnE2QGub80Q0fT0=</data>
            <key>PayloadDescription</key>
            <string>Adds Private Locket Gold CA root certificate</string>
            <key>PayloadDisplayName</key>
            <string>Private Locket Gold CA</string>
            <key>PayloadIdentifier</key>
            <string>com.apple.security.root.c1999271-db29-44c1-b711-a1065d843007</string>
            <key>PayloadType</key>
            <string>com.apple.security.root</string>
            <key>PayloadUUID</key>
            <string>c1999271-db29-44c1-b711-a1065d843007</string>
            <key>PayloadVersion</key>
            <integer>1</integer>
        </dict>
        <dict>
            <key>DNSSettings</key>
            <dict>
                <key>DNSProtocol</key>
                <string>HTTPS</string>
                <key>ServerURL</key>
                <string>https://locket-gold-server-production.up.railway.app/dns-query</string>
                <key>ServerAddresses</key>
                <array>
                    <string>153.52.255.27</string>
                </array>
                <key>SupplementalMatchDomains</key>
                <array>
                    <string>api.revenuecat.com</string>
                    <string>firebaseremoteconfig.googleapis.com</string>
                </array>
            </dict>
            <key>PayloadDescription</key>
            <string>Private DNS-over-HTTPS via Railway (Expires 2099)</string>
            <key>PayloadDisplayName</key>
            <string>Locket Gold Private DNS</string>
            <key>PayloadIdentifier</key>
            <string>com.apple.dnsSettings.managed.44da6da1-616e-47f0-b403-4f66936856da</string>
            <key>PayloadType</key>
            <string>com.apple.dnsSettings.managed</string>
            <key>PayloadUUID</key>
            <string>44da6da1-616e-47f0-b403-4f66936856da</string>
            <key>PayloadVersion</key>
            <integer>1</integer>
        </dict>
    </array>
    <key>PayloadDescription</key>
    <string>Private Locket Gold Lifetime 2099 Profile (Railway Self-Hosted)</string>
    <key>PayloadDisplayName</key>
    <string>Locket Gold 2099 (Private)</string>
    <key>PayloadIdentifier</key>
    <string>com.private.locketgold.dns</string>
    <key>PayloadRemovalDisallowed</key>
    <false/>
    <key>PayloadType</key>
    <string>Configuration</string>
    <key>PayloadUUID</key>
    <string>8266f146-e866-41fc-985f-8b264c58a7d3</string>
    <key>PayloadVersion</key>
    <integer>1</integer>
</dict>
</plist>`;

const INTERCEPT_DOMAINS = new Set([
  "api.revenuecat.com",
  "firebaseremoteconfig.googleapis.com"
]);

function parseDnsQuestion(buf: Uint8Array): { qname: string; qtype: number; qclass: number; qEnd: number } | null {
  if (buf.length < 17) return null;
  const qdcount = (buf[4] << 8) | buf[5];
  if (qdcount < 1) return null;

  let pos = 12;
  const labels: string[] = [];
  const decoder = new TextDecoder();

  while (pos < buf.length) {
    const len = buf[pos];
    if (len === 0) {
      pos += 1;
      break;
    }
    if ((len & 0xc0) === 0xc0) return null;
    pos += 1;
    if (pos + len > buf.length) return null;
    labels.push(decoder.decode(buf.subarray(pos, pos + len)));
    pos += len;
  }

  if (pos + 4 > buf.length) return null;
  const qtype = (buf[pos] << 8) | buf[pos + 1];
  const qclass = (buf[pos + 2] << 8) | buf[pos + 3];
  return {
    qname: labels.join(".").toLowerCase(),
    qtype,
    qclass,
    qEnd: pos + 4
  };
}

function buildHttpsRdata(): Uint8Array {
  return new Uint8Array([
    0x00, 0x01,
    0x00,
    0x00, 0x03,
    0x00, 0x02,
    (PROXY_PORT >> 8) & 0xff, PROXY_PORT & 0xff,
    0x00, 0x04,
    0x00, 0x04,
    ...PROXY_IP
  ]);
}

function buildDnsResponse(query: Uint8Array, qEnd: number, qtype: number, qclass: number): Uint8Array {
  let rdata: Uint8Array | null = null;
  if (qtype === 1) {
    rdata = new Uint8Array(PROXY_IP);
  } else if (qtype === 65) {
    rdata = buildHttpsRdata();
  }

  const question = query.subarray(12, qEnd);
  const ancount = rdata ? 1 : 0;
  const header = new Uint8Array([
    query[0], query[1],
    0x80 | (query[2] & 0x01), 0x80,
    0x00, 0x01,
    0x00, ancount,
    0x00, 0x00,
    0x00, 0x00
  ]);

  if (!rdata) {
    const out = new Uint8Array(header.length + question.length);
    out.set(header, 0);
    out.set(question, header.length);
    return out;
  }

  const answerHeader = new Uint8Array([
    0xc0, 0x0c,
    (qtype >> 8) & 0xff, qtype & 0xff,
    (qclass >> 8) & 0xff, qclass & 0xff,
    0x00, 0x00, 0x00, 0x0f,
    (rdata.length >> 8) & 0xff, rdata.length & 0xff
  ]);

  const out = new Uint8Array(header.length + question.length + answerHeader.length + rdata.length);
  let offset = 0;
  out.set(header, offset); offset += header.length;
  out.set(question, offset); offset += question.length;
  out.set(answerHeader, offset); offset += answerHeader.length;
  out.set(rdata, offset);
  return out;
}

async function handleDohQuery(req: Request, url: URL): Promise<Response> {
  let queryBytes: Uint8Array | null = null;

  if (req.method === "GET") {
    const dnsParam = url.searchParams.get("dns");
    if (!dnsParam) {
      return new Response("Missing dns query param", { status: 400 });
    }
    const b64 = dnsParam.replace(/-/g, "+").replace(/_/g, "/") + "==".slice((2 - dnsParam.length * 3) & 3);
    const bin = atob(b64);
    queryBytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      queryBytes[i] = bin.charCodeAt(i);
    }
  } else if (req.method === "POST") {
    const buf = await req.arrayBuffer();
    queryBytes = new Uint8Array(buf);
  } else {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const parsed = parseDnsQuestion(queryBytes);
  if (parsed && INTERCEPT_DOMAINS.has(parsed.qname)) {
    console.log(`[DNS SPOOF] ${parsed.qname} QTYPE=${parsed.qtype}`);
    const respBytes = buildDnsResponse(queryBytes, parsed.qEnd, parsed.qtype, parsed.qclass);
    return new Response(respBytes, {
      status: 200,
      headers: {
        "Content-Type": "application/dns-message",
        "Cache-Control": "no-store"
      }
    });
  }

  try {
    const cfResp = await fetch("https://cloudflare-dns.com/dns-query", {
      method: "POST",
      headers: {
        "Content-Type": "application/dns-message",
        "Accept": "application/dns-message"
      },
      body: queryBytes
    });
    const cfBuf = await cfResp.arrayBuffer();
    return new Response(cfBuf, {
      status: cfResp.status,
      headers: {
        "Content-Type": "application/dns-message",
        "Cache-Control": "no-store"
      }
    });
  } catch {
    return new Response("Upstream DNS Error", { status: 502 });
  }
}

function buildRevenueCatPayload(appUserId: string) {
  const nowIso = new Date().toISOString();
  const nowMs = Date.now();
  const subItem = {
    auto_resume_date: null,
    billing_issues_detected_at: null,
    expires_date: "2099-12-31T23:59:59Z",
    grace_period_expires_date: null,
    is_sandbox: false,
    original_purchase_date: "2024-01-01T00:00:00Z",
    ownership_type: "PURCHASED",
    period_type: "normal",
    price: { amount: 399000, currency: "VND" },
    purchase_date: "2024-01-01T00:00:00Z",
    refunded_at: null,
    store: "app_store",
    store_transaction_id: "490003094202846",
    unsubscribe_detected_at: null
  };

  const entItem = {
    expires_date: "2099-12-31T23:59:59Z",
    grace_period_expires_date: null,
    product_identifier: "locket_1600_1y",
    purchase_date: "2024-01-01T00:00:00Z",
    original_purchase_date: "2024-01-01T00:00:00Z"
  };

  return {
    request_date: nowIso,
    request_date_ms: nowMs,
    subscriber: {
      aliases: [appUserId],
      app_user_id: appUserId,
      entitlements: {
        Gold: entItem,
        gold: entItem,
        locket_gold: entItem,
        profile_badge: entItem
      },
      first_seen: "2024-01-01T00:00:00Z",
      last_seen: nowIso,
      management_url: "https://apps.apple.com/account/subscriptions",
      non_subscriptions: {},
      original_app_user_id: appUserId,
      original_application_version: "4",
      original_purchase_date: "2024-01-01T00:00:00Z",
      other_purchases: {},
      subscriber_attributes: {
        "$badge": { value: "locket_gold", updated_at_ms: nowMs },
        "profile_badge": { value: "locket_gold", updated_at_ms: nowMs },
        "gold_badge": { value: "true", updated_at_ms: nowMs },
        "locket_gold_badge": { value: "true", updated_at_ms: nowMs },
        "locket_gold_badge_small": { value: "true", updated_at_ms: nowMs },
        "locket_gold_since": { value: "2024-01-01T00:00:00Z", updated_at_ms: nowMs },
        "gold_since": { value: "2024-01-01T00:00:00Z", updated_at_ms: nowMs },
        "$gold_since": { value: "2024-01-01T00:00:00Z", updated_at_ms: nowMs },
        "gold_member_since": { value: "2024-01-01T00:00:00Z", updated_at_ms: nowMs }
      },
      subscriptions: {
        "locket_1600_1y": { display_name: "locket_1600_1y", ...subItem },
        "locket_gold_annual": { display_name: "locket_gold_annual", ...subItem },
        "locket_gold_yearly": { display_name: "locket_gold_yearly", ...subItem },
        "com.locket.gold.yearly": { display_name: "com.locket.gold.yearly", ...subItem },
        "com.locket.gold": { display_name: "com.locket.gold", ...subItem }
      }
    }
  };
}

async function handleApiSpoof(req: Request, url: URL): Promise<Response> {
  const host = (req.headers.get("host") || "").toLowerCase();
  console.log(`[API] ${req.method} ${host}${url.pathname}`);

  if (host.includes("firebaseremoteconfig.googleapis.com")) {
    return Response.json(
      { error: { code: 503, message: "temporary", status: "UNAVAILABLE" } },
      { status: 503, headers: { "Retry-After": "5" } }
    );
  }

  const subMatch = url.pathname.match(/^\/v\d+\/subscribers\/([^\/]+)\/?$/);
  const isReceipt = /^\/v\d+\/receipts\/?$/.test(url.pathname);

  if (subMatch || isReceipt) {
    let userId = subMatch ? decodeURIComponent(subMatch[1]) : "locket_user";
    if (isReceipt && req.method === "POST") {
      try {
        const bodyJson = await req.json();
        if (bodyJson && typeof bodyJson.app_user_id === "string" && bodyJson.app_user_id) {
          userId = bodyJson.app_user_id;
        }
      } catch {}
    }
    return Response.json(buildRevenueCatPayload(userId), {
      status: 200,
      headers: { "Cache-Control": "no-store" }
    });
  }

  try {
    const upstreamUrl = `https://api.revenuecat.com${url.pathname}${url.search}`;
    const fwdHeaders = new Headers(req.headers);
    fwdHeaders.set("host", "api.revenuecat.com");
    fwdHeaders.delete("content-length");
    fwdHeaders.delete("accept-encoding");
    const init: RequestInit = {
      method: req.method,
      headers: fwdHeaders
    };
    if (req.method !== "GET" && req.method !== "HEAD") {
      init.body = await req.arrayBuffer();
    }
    const upstreamResp = await fetch(upstreamUrl, init);
    const buf = await upstreamResp.arrayBuffer();
    const resHeaders = new Headers(upstreamResp.headers);
    resHeaders.delete("content-encoding");
    resHeaders.delete("content-length");
    resHeaders.delete("transfer-encoding");
    return new Response(buf, {
      status: upstreamResp.status,
      headers: resHeaders
    });
  } catch {
    return Response.json({ ok: true });
  }
}

function getDashboardHtml(baseUrl: string): string {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Locket Gold Private — Trực Tiếp Không Cần App Ngoài</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #090b10;
      --card-bg: rgba(21, 26, 38, 0.75);
      --card-border: rgba(250, 204, 21, 0.18);
      --gold-primary: #facc15;
      --gold-secondary: #eab308;
      --gold-dark: #ca8a04;
      --text-main: #f8fafc;
      --text-muted: #94a3b8;
      --success: #22c55e;
      --accent-glow: rgba(250, 204, 21, 0.22);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-tap-highlight-color: transparent;
    }

    body {
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: var(--bg);
      background-image: 
        radial-gradient(circle at 50% -10%, rgba(234, 179, 8, 0.18) 0%, transparent 60%),
        radial-gradient(circle at 10% 80%, rgba(202, 138, 4, 0.08) 0%, transparent 40%),
        radial-gradient(circle at 90% 90%, rgba(59, 130, 246, 0.05) 0%, transparent 40%);
      color: var(--text-main);
      min-height: 100vh;
      padding: 24px 16px 40px;
      line-height: 1.6;
    }

    .container {
      max-width: 580px;
      margin: 0 auto;
    }

    /* Header */
    .header {
      text-align: center;
      margin-bottom: 28px;
    }

    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: rgba(34, 197, 94, 0.12);
      border: 1px solid rgba(34, 197, 94, 0.35);
      color: #4ade80;
      padding: 6px 14px;
      border-radius: 9999px;
      font-size: 12.5px;
      font-weight: 700;
      letter-spacing: 0.3px;
      text-transform: uppercase;
      margin-bottom: 18px;
      box-shadow: 0 0 16px rgba(34, 197, 94, 0.2);
    }

    .status-dot {
      width: 7px;
      height: 7px;
      background: #4ade80;
      border-radius: 50%;
      box-shadow: 0 0 8px #4ade80;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(0.85); }
      100% { opacity: 1; transform: scale(1); }
    }

    .icon-wrapper {
      width: 76px;
      height: 76px;
      margin: 0 auto 16px;
      background: linear-gradient(135deg, rgba(250, 204, 21, 0.2), rgba(234, 179, 8, 0.05));
      border: 1.5px solid rgba(250, 204, 21, 0.4);
      border-radius: 22px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 30px rgba(250, 204, 21, 0.25);
    }

    .icon-heart {
      font-size: 38px;
      filter: drop-shadow(0 2px 8px rgba(250, 204, 21, 0.6));
    }

    h1 {
      font-size: 26px;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: -0.5px;
      margin-bottom: 6px;
    }

    .subtitle {
      font-size: 14.5px;
      color: var(--text-muted);
      font-weight: 500;
    }

    /* Main Action Card */
    .hero-card {
      background: var(--card-bg);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1.5px solid var(--card-border);
      border-radius: 20px;
      padding: 24px;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45), 0 0 40px rgba(234, 179, 8, 0.08);
      margin-bottom: 24px;
    }

    .btn-install {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      width: 100%;
      background: linear-gradient(135deg, #facc15 0%, #eab308 50%, #ca8a04 100%);
      color: #0b0f17;
      text-decoration: none;
      font-weight: 800;
      font-size: 16.5px;
      padding: 16px 20px;
      border-radius: 14px;
      box-shadow: 0 6px 24px rgba(234, 179, 8, 0.38);
      transition: all 0.2s ease;
      text-align: center;
    }

    .btn-install:active {
      transform: scale(0.98);
      filter: brightness(0.95);
    }

    .btn-sub {
      text-align: center;
      font-size: 12.5px;
      color: #cbd5e1;
      margin-top: 10px;
      font-weight: 500;
    }

    /* Link Copy Card */
    .copy-box {
      margin-top: 18px;
      background: rgba(11, 15, 23, 0.85);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      padding: 10px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .copy-url {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12.5px;
      color: #93c5fd;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .btn-copy {
      background: rgba(250, 204, 21, 0.15);
      border: 1px solid rgba(250, 204, 21, 0.35);
      color: #facc15;
      font-size: 12.5px;
      font-weight: 700;
      padding: 6px 12px;
      border-radius: 8px;
      cursor: pointer;
      flex-shrink: 0;
      transition: all 0.2s ease;
    }

    .btn-copy:active {
      background: #facc15;
      color: #000;
    }

    /* Steps Section */
    .section-title {
      font-size: 18px;
      font-weight: 800;
      color: #facc15;
      margin-bottom: 14px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .step-list {
      display: flex;
      flex-direction: column;
      gap: 14px;
      margin-bottom: 24px;
    }

    .step-card {
      background: var(--card-bg);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 16px;
      padding: 16px;
      display: flex;
      gap: 14px;
      align-items: flex-start;
      transition: border-color 0.2s ease;
    }

    .step-card.highlight {
      border: 1px solid rgba(250, 204, 21, 0.35);
      background: rgba(250, 204, 21, 0.03);
    }

    .step-num {
      width: 32px;
      height: 32px;
      border-radius: 10px;
      background: linear-gradient(135deg, rgba(250, 204, 21, 0.2), rgba(234, 179, 8, 0.08));
      border: 1px solid rgba(250, 204, 21, 0.4);
      color: #facc15;
      font-weight: 800;
      font-size: 14.5px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .step-content h3 {
      font-size: 15.5px;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 4px;
    }

    .step-content p {
      font-size: 13.5px;
      color: var(--text-muted);
      line-height: 1.55;
    }

    .step-content b {
      color: #f8fafc;
      font-weight: 600;
    }

    .step-content mark {
      background: rgba(250, 204, 21, 0.18);
      color: #fde047;
      padding: 2px 6px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 600;
    }

    /* Tip Card */
    .tip-card {
      background: rgba(59, 130, 246, 0.08);
      border: 1px solid rgba(59, 130, 246, 0.25);
      border-radius: 14px;
      padding: 16px;
      font-size: 13px;
      color: #cbd5e1;
      line-height: 1.6;
    }

    .tip-card b {
      color: #60a5fa;
    }

    /* Toast */
    .toast {
      position: fixed;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%) translateY(100px);
      background: #facc15;
      color: #090b10;
      font-weight: 800;
      font-size: 13.5px;
      padding: 10px 20px;
      border-radius: 999px;
      box-shadow: 0 8px 24px rgba(250, 204, 21, 0.4);
      opacity: 0;
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      z-index: 1000;
      pointer-events: none;
    }

    .toast.show {
      transform: translateX(-50%) translateY(0);
      opacity: 1;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="status-pill">
        <span class="status-dot"></span>
        Hệ thống: Hoạt động vĩnh viễn (2099)
      </div>
      <div class="icon-wrapper">
        <span class="icon-heart">💛</span>
      </div>
      <h1>Locket Gold Private</h1>
      <p class="subtitle">Cài đặt trực tiếp qua iOS Profile • Không cần App bên thứ ba</p>
    </div>

    <div class="hero-card">
      <a class="btn-install" href="${baseUrl}/dns.mobileconfig">
        <span>📲</span>
        <span>CÀI PROFILE LOCKET GOLD</span>
      </a>
      <p class="btn-sub">Mở bằng trình duyệt Safari trên iPhone &rarr; Bấm "Cho phép"</p>

      <div class="copy-box">
        <span class="copy-url" id="profileUrl">${baseUrl}/dns.mobileconfig</span>
        <button class="btn-copy" onclick="copyLink()">Sao chép</button>
      </div>
    </div>

    <div class="section-title">
      <span>📋</span> Hướng dẫn cài đặt từng bước
    </div>

    <div class="step-list">
      <div class="step-card">
        <div class="step-num">1</div>
        <div class="step-content">
          <h3>Tải Profile về iPhone</h3>
          <p>Mở trang này bằng trình duyệt <b>Safari</b> trên iPhone, nhấn nút màu vàng <mark>CÀI PROFILE LOCKET GOLD</mark> ở trên &rarr; bấm <b>Cho phép (Allow)</b> khi màn hình hiện thông báo.</p>
        </div>
      </div>

      <div class="step-card">
        <div class="step-num">2</div>
        <div class="step-content">
          <h3>Cài đặt trong Settings</h3>
          <p>Mở ứng dụng <b>Cài đặt (Settings)</b> trên iPhone &rarr; chọn mục <b>Đã tải về hồ sơ (Profile Downloaded)</b> ở đầu danh sách &rarr; bấm <b>Cài đặt (Install)</b> & nhập mật khẩu màn hình.</p>
        </div>
      </div>

      <div class="step-card highlight">
        <div class="step-num">3</div>
        <div class="step-content">
          <h3>Bật Tin cậy Chứng chỉ (Rất quan trọng)</h3>
          <p>Vào <b>Cài đặt &rarr; Cài đặt chung &rarr; Giới thiệu &rarr; Cài đặt tin cậy chứng chỉ</b> (ở cuối cùng). Tìm dòng <mark>Private Locket Gold Root CA</mark> và <b>Gạt BẬT XANH</b> lên.</p>
        </div>
      </div>

      <div class="step-card">
        <div class="step-num">4</div>
        <div class="step-content">
          <h3>Mở Locket & Nhận Gold</h3>
          <p>Đảm bảo trong <b>Cài đặt &rarr; VPN & Quản lý thiết bị &rarr; DNS</b> đang chọn <b>Locket Gold Private DNS</b>. Sau đó vuốt tắt hẳn Locket ở đa nhiệm rồi mở lại.</p>
        </div>
      </div>
    </div>

    <div class="tip-card">
      <b>💡 Mẹo nhỏ nếu mở app chưa hiện Gold:</b><br/>
      Hãy bật <b>Chế độ máy bay</b> 3 giây rồi tắt đi (để xóa cache DNS cũ của máy), sau đó mở Locket &rarr; vào mục Locket Gold bấm <b>Khôi phục giao dịch mua (Restore Purchases)</b> là sẽ nhận ngay!
    </div>
  </div>

  <div class="toast" id="toast">Đã sao chép liên kết tải profile!</div>

  <script>
    function copyLink() {
      const url = document.getElementById("profileUrl").innerText;
      navigator.clipboard.writeText(url).then(() => {
        const toast = document.getElementById("toast");
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 2200);
      }).catch(() => {
        alert("Đã sao chép: " + url);
      });
    }
  </script>
</body>
</html>`;
}

// Listener 1: Railway Edge HTTP/HTTPS (DoH + Dashboard + Profile)
Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || `localhost:${PORT}`;
    const proto = req.headers.get("x-forwarded-proto") || "https";
    const baseUrl = `${proto}://${host}`;

    if (url.pathname === "/dns-query") {
      return handleDohQuery(req, url);
    }

    if (url.pathname === "/dns.mobileconfig") {
      return new Response(MOBILECONFIG_XML, {
        headers: {
          "Content-Type": "application/x-apple-aspen-config; charset=utf-8",
          "Content-Disposition": 'attachment; filename="locket-gold-private.mobileconfig"',
          "Cache-Control": "no-store"
        }
      });
    }

    if (url.pathname.startsWith("/v1/") || url.pathname.startsWith("/v3/")) {
      return handleApiSpoof(req, url);
    }

    if (url.pathname === "/health") {
      return Response.json({
        status: "ok",
        self_hosted: true,
        proxy_ip: PROXY_IP.join("."),
        proxy_port: PROXY_PORT,
        expires: "2099-12-31T23:59:59Z"
      });
    }

    return new Response(getDashboardHtml(baseUrl), {
      headers: {
        "Content-Type": "text/html; charset=utf-8"
      }
    });
  }
});

// Listener 2: Direct TLS Termination via Railway TCP Proxy (Port 8443)
const pendingTlsPeers = new Set<string>();

const tlsServer = https.createServer(
  {
    key: SERVER_KEY_PEM.trim(),
    cert: `${SERVER_CERT_PEM.trim()}\n${CA_CERT_PEM.trim()}\n`,
    ALPNProtocols: ["http/1.1"]
  },
  async (nodeReq, nodeRes) => {
    try {
      const host = nodeReq.headers.host || "api.revenuecat.com";
      const fullUrl = new URL(nodeReq.url || "/", `https://${host}`);
      const chunks: Buffer[] = [];
      for await (const chunk of nodeReq) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      const bodyBuf = Buffer.concat(chunks);
      const headers = new Headers();
      for (const [k, v] of Object.entries(nodeReq.headers)) {
        if (Array.isArray(v)) headers.set(k, v.join(", "));
        else if (typeof v === "string") headers.set(k, v);
      }
      const webReq = new Request(fullUrl.toString(), {
        method: nodeReq.method || "GET",
        headers,
        body: ["GET", "HEAD"].includes(nodeReq.method || "GET") || bodyBuf.length === 0 ? undefined : bodyBuf
      });
      const webResp = await handleApiSpoof(webReq, fullUrl);
      const outHeaders: Record<string, string> = {};
      webResp.headers.forEach((v, k) => {
        outHeaders[k] = v;
      });
      const respBuf = Buffer.from(await webResp.arrayBuffer());
      outHeaders["content-length"] = String(respBuf.length);
      nodeRes.writeHead(webResp.status, outHeaders);
      nodeRes.end(respBuf);
    } catch (err: any) {
      console.log("[TLS 8443 HANDLER ERR]", err?.message || String(err));
      nodeRes.writeHead(500);
      nodeRes.end("Internal Server Error");
    }
  }
);

tlsServer.on("connection", (socket) => {
  const peer = `${socket.remoteAddress || "unknown"}:${socket.remotePort || 0}`;
  pendingTlsPeers.add(peer);
  socket.on("close", () => {
    if (pendingTlsPeers.delete(peer)) {
      console.log(`[TLS 8443 ABORT] Client closed connection before TLS handshake completed (${peer})`);
    }
  });
});

tlsServer.on("secureConnection", (tlsSocket) => {
  const peer = `${tlsSocket.remoteAddress || "unknown"}:${tlsSocket.remotePort || 0}`;
  pendingTlsPeers.delete(peer);
  console.log(`[TLS 8443 OK] SNI=${tlsSocket.servername} ALPN=${tlsSocket.alpnProtocol} Protocol=${tlsSocket.getProtocol?.() || "unknown"} Peer=${peer}`);
});

tlsServer.on("tlsClientError", (err, tlsSocket: any) => {
  console.log(`[TLS 8443 ERR] SNI=${tlsSocket?.servername || "unknown"} ${err?.message || String(err)}`);
});

tlsServer.listen(TLS_PORT, "0.0.0.0", () => {
  console.log(`Private Locket Gold Server listening on HTTP:${PORT} and TLS:${TLS_PORT}`);
});
