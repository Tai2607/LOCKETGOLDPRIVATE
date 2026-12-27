import urllib.request, socket, ssl, base64, json, struct

scratch = r'C:\Users\Admin\.gemini\antigravity\brain\a82dad47-9d0b-4ccc-8da0-c47832bc40a0\scratch'
BASE = 'https://locket-gold-server-production.up.railway.app'
PROXY_IP = '66.33.22.254'
PROXY_PORT = 33051

def encode_qname(domain):
    out = b''
    for p in domain.split('.'):
        out += bytes([len(p)]) + p.encode()
    return out + b'\x00'

def doh_query(domain, qtype):
    q = b'\xab\xcd\x01\x00\x00\x01\x00\x00\x00\x00\x00\x00' + encode_qname(domain) + struct.pack('!HH', qtype, 1)
    b64 = base64.urlsafe_b64encode(q).decode().rstrip('=')
    req = urllib.request.Request(f'{BASE}/dns-query?dns={b64}', headers={'Accept': 'application/dns-message'})
    with urllib.request.urlopen(req, timeout=15) as r:
        assert r.status == 200
        return r.read()

resp_65 = doh_query('api.revenuecat.com', 65)
rdlen = struct.unpack('!H', resp_65[-19:-17])[0] if len(resp_65) >= 19 else -1
rdata = resp_65[-17:]
print('DoH HTTPS RDLENGTH:', rdlen, 'hex:', rdata.hex())
assert rdlen == 17, f'Expected RDLENGTH=17, got {rdlen}'
assert rdata.hex() == '00010000030002811b00040004422116fe', f'Unexpected HTTPS rdata: {rdata.hex()}'

# Parse SvcParams from rdata (priority=2B, target=1B root, then SvcParams TLVs)
idx = 3
svc_params = {}
while idx < len(rdata):
    key, plen = struct.unpack('!HH', rdata[idx:idx+4])
    val = rdata[idx+4:idx+4+plen]
    svc_params[key] = val
    idx += 4 + plen
assert 1 not in svc_params, f'Unexpected Key 1 (alpn) in Type 65: {svc_params}'
assert struct.unpack('!H', svc_params[3])[0] == PROXY_PORT
assert list(svc_params[4]) == [66, 33, 22, 254]
print('DoH Type 65 parsed OK: Key3 port=33051, Key4 ipv4hint=66.33.22.254, no Key1 alpn')

ctx = ssl.create_default_context(cafile=f'{scratch}\\ca_cert.pem')
ctx.check_hostname = True
ctx.verify_mode = ssl.CERT_REQUIRED
ctx.set_alpn_protocols(['h2', 'http/1.1'])

with socket.create_connection((PROXY_IP, PROXY_PORT), timeout=10) as sock:
    with ctx.wrap_socket(sock, server_hostname='api.revenuecat.com') as ssock:
        alpn = ssock.selected_alpn_protocol()
        print('Selected ALPN:', repr(alpn), '(RFC 9460 §7.1.1 allows None when Key 1 alpn omitted)')

        ssock.sendall(b'GET /v1/subscribers/iphone_verify_user HTTP/1.1\r\nHost: api.revenuecat.com\r\nConnection: close\r\n\r\n')
        raw = b''
        while True:
            chunk = ssock.recv(4096)
            if not chunk:
                break
            raw += chunk
        hdr, body = raw.split(b'\r\n\r\n', 1)
        hdr_text = hdr.decode()
        status_line = hdr_text.splitlines()[0]
        print('HTTP Status:', status_line)
        assert '200 OK' in status_line
        cl_lines = [l for l in hdr_text.splitlines() if l.lower().startswith('content-length:')]
        assert cl_lines, f'Missing Content-Length header in:\n{hdr_text}'
        cl_val = int(cl_lines[0].split(':', 1)[1].strip())
        assert cl_val == len(body), f'Content-Length {cl_val} != body len {len(body)}'
        data = json.loads(body.decode())
        exp = data['subscriber']['entitlements']['Gold']['expires_date']
        print('GET /v1/subscribers Gold expires_date:', exp, 'Content-Length:', cl_val)
        assert exp == '2099-12-31T23:59:59Z'

with socket.create_connection((PROXY_IP, PROXY_PORT), timeout=10) as sock:
    with ctx.wrap_socket(sock, server_hostname='api.revenuecat.com') as ssock:
        payload = json.dumps({'app_user_id': 'iphone_receipt_user'}).encode()
        req = (
            f'POST /v1/receipts HTTP/1.1\r\nHost: api.revenuecat.com\r\n'
            f'Content-Type: application/json\r\nContent-Length: {len(payload)}\r\nConnection: close\r\n\r\n'
        ).encode() + payload
        ssock.sendall(req)
        raw = b''
        while True:
            chunk = ssock.recv(4096)
            if not chunk:
                break
            raw += chunk
        hdr, body = raw.split(b'\r\n\r\n', 1)
        hdr_text = hdr.decode()
        cl_lines = [l for l in hdr_text.splitlines() if l.lower().startswith('content-length:')]
        assert cl_lines, f'Missing Content-Length header in:\n{hdr_text}'
        cl_val = int(cl_lines[0].split(':', 1)[1].strip())
        assert cl_val == len(body), f'Content-Length {cl_val} != body len {len(body)}'
        data = json.loads(body.decode())
        print('POST /v1/receipts status:', hdr_text.splitlines()[0], 'app_user_id:', data['subscriber']['app_user_id'], 'Content-Length:', cl_val)
        assert data['subscriber']['entitlements']['Gold']['expires_date'] == '2099-12-31T23:59:59Z'

print('ALL ALPN + TLS + REVENUECAT CHECKS PASSED 100%!')
