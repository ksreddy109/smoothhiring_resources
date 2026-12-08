"""Private CONNECT proxy: fixed hostname allowlist, normal DNS, public IPv4 only."""
import socket,socketserver,select,ipaddress,threading,json,pathlib
ALLOW=frozenset(json.loads(pathlib.Path('/opt/resource-cms/shared/network/allowed-hosts.json').read_text()))
LIMIT=threading.BoundedSemaphore(16)
def permitted(authority):
 if authority.count(':')!=1:return None
 host,port=authority.rsplit(':',1)
 return host if host in ALLOW and port=='443' else None
class Handler(socketserver.StreamRequestHandler):
 def handle(self):
  if not LIMIT.acquire(blocking=False):return
  upstream=None
  try:
   self.connection.settimeout(15);line=self.rfile.readline(4097)
   if len(line)>4096:return
   try:method,authority,version=line.decode('ascii').strip().split(' ')
   except Exception:return
   host=permitted(authority) if method=='CONNECT' and version in ['HTTP/1.0','HTTP/1.1'] else None
   size=0
   while True:
    header=self.rfile.readline(4097);size+=len(header)
    if size>16384 or not header:return
    if header in [b'\r\n',b'\n']:break
   if not host:self.wfile.write(b'HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');return
   addresses=sorted(set(a[4][0] for a in socket.getaddrinfo(host,443,family=socket.AF_INET,type=socket.SOCK_STREAM)))
   if not addresses or any(not ipaddress.ip_address(a).is_global for a in addresses):return
   for address in addresses:
    try:upstream=socket.create_connection((address,443),timeout=8);break
    except OSError:continue
   if upstream is None:return
   self.wfile.write(b'HTTP/1.1 200 Connection Established\r\n\r\n');self.wfile.flush();self.connection.settimeout(None);upstream.settimeout(None);moved=0
   while moved<536870912:
    ready,_,_=select.select([self.connection,upstream],[],[],90)
    if not ready:return
    for source in ready:
     data=source.recv(65536)
     if not data:return
     (upstream if source is self.connection else self.connection).sendall(data);moved+=len(data)
  except (OSError,ValueError,UnicodeError):pass
  finally:
   if upstream:upstream.close()
   LIMIT.release()
class Server(socketserver.ThreadingTCPServer):
 allow_reuse_address=True;daemon_threads=True
if __name__=='__main__':
 with Server(('127.0.0.1',3199),Handler) as server:server.serve_forever()
