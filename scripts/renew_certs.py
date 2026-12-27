import datetime, ipaddress
from cryptography import x509
from cryptography.x509.oid import NameOID, ExtendedKeyUsageOID
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.backends import default_backend

scratch = r'C:\Users\Admin\.gemini\antigravity\brain\a82dad47-9d0b-4ccc-8da0-c47832bc40a0\scratch'

with open(f'{scratch}\\ca_cert.pem', 'rb') as f:
    ca_cert = x509.load_pem_x509_certificate(f.read(), default_backend())
with open(f'{scratch}\\ca_key.pem', 'rb') as f:
    ca_key = serialization.load_pem_private_key(f.read(), password=None, backend=default_backend())
with open(f'{scratch}\\server_key.pem', 'rb') as f:
    srv_key = serialization.load_pem_private_key(f.read(), password=None, backend=default_backend())

now = datetime.datetime.now(datetime.timezone.utc)
srv_name = x509.Name([
    x509.NameAttribute(NameOID.ORGANIZATION_NAME, u'Private Locket Gold'),
    x509.NameAttribute(NameOID.COMMON_NAME, u'api.revenuecat.com'),
])

san_list = [
    x509.DNSName(u'api.revenuecat.com'),
    x509.DNSName(u'*.revenuecat.com'),
    x509.DNSName(u'firebaseremoteconfig.googleapis.com'),
    x509.DNSName(u'api.locketcamera.com'),
    x509.DNSName(u'*.locketcamera.com'),
    x509.DNSName(u'us-central1-locket-4252a.cloudfunctions.net'),
    x509.DNSName(u'locket-gold-server-production.up.railway.app'),
    x509.DNSName(u'tramway.proxy.rlwy.net'),
    x509.IPAddress(ipaddress.ip_address('66.33.22.254')),
]

srv_cert = (
    x509.CertificateBuilder()
    .subject_name(srv_name)
    .issuer_name(ca_cert.subject)
    .public_key(srv_key.public_key())
    .serial_number(x509.random_serial_number())
    .not_valid_before(now - datetime.timedelta(days=1))
    .not_valid_after(now + datetime.timedelta(days=394))
    .add_extension(x509.BasicConstraints(ca=False, path_length=None), critical=False)
    .add_extension(x509.KeyUsage(
        digital_signature=True, content_commitment=False, key_encipherment=True,
        data_encipherment=False, key_agreement=False, key_cert_sign=False,
        crl_sign=False, encipher_only=False, decipher_only=False
    ), critical=True)
    .add_extension(x509.ExtendedKeyUsage([ExtendedKeyUsageOID.SERVER_AUTH]), critical=False)
    .add_extension(x509.SubjectAlternativeName(san_list), critical=False)
    .add_extension(x509.SubjectKeyIdentifier.from_public_key(srv_key.public_key()), critical=False)
    .add_extension(x509.AuthorityKeyIdentifier.from_issuer_public_key(ca_key.public_key()), critical=False)
    .sign(ca_key, hashes.SHA256())
)

pem = srv_cert.public_bytes(serialization.Encoding.PEM)
with open(f'{scratch}\\server_cert.pem', 'wb') as f:
    f.write(pem)

print('Re-signed server_cert.pem successfully!')
print('Days valid:', (srv_cert.not_valid_after_utc - srv_cert.not_valid_before_utc).days)
print(pem.decode('ascii'))
